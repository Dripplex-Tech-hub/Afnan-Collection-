// Release authority check for Afnan deployment and migration workflows.
//
// Replaces the former `github.actor == github.repository_owner` comparison, which became impossible
// to satisfy when the repository moved to the Dripplex-Tech-hub organization (an organization can
// never be the actor of a run). Instead of naming an account, authority is verified from GitHub's
// own server-side controls at run time:
//
//   1. The named GitHub environment exists, requires at least one reviewer, and restricts which
//      refs may deploy to it. The job that holds the Cloudflare token runs in that environment, so
//      GitHub itself holds the job until a required reviewer approves it.
//   2. Production additionally requires "Prevent self-review" and no administrator bypass, so the
//      person who starts a release can never be the one who approves it.
//   3. Non-production (--dispatcher-only, acceptance): no approval is enforced, so a manual dispatch
//      requires the repository `admin` role instead.
//
// Fails closed: if any control is missing or cannot be read, the run stops before any secret is
// exposed, and the summary names the exact administrator action required. Never edit this check to
// pass without the equivalent server-side protection in place.
//
// Usage: node verify-release-authority.mjs <environment> [--report | --dispatcher-only]
//   --report           print what is configured, never fail (pull-request CI evidence only)
//   --dispatcher-only  for non-production (acceptance): require the admin dispatcher as before the
//                      transfer, and report (not enforce) the environment's reviewer/branch protection.
//                      Production always uses the strict default.
import assert from "node:assert/strict";
import fs from "node:fs";

const [environment, mode] = process.argv.slice(2);
const report = mode === "--report";
const dispatcherOnly = mode === "--dispatcher-only";
// Environment protection: enforced by default; recorded as a warning in dispatcher-only mode.
const protection = (ok, message) => {
  if (ok) return;
  if (!dispatcherOnly) assert.fail(message);
  out(`- Warning (not enforced for this non-production target): ${message}`);
};
const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, GITHUB_ACTOR: actor } = process.env;
const event = process.env.GITHUB_EVENT_NAME;
const api = process.env.GITHUB_API_URL || "https://api.github.com";
const lines = [`### Release authority: \`${environment}\``];
const out = (s) => {
  lines.push(s);
  console.log(s);
};
const summary = () => {
  if (process.env.GITHUB_STEP_SUMMARY)
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
};

async function gh(path) {
  const res = await fetch(api + path, {
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(`GET ${path} -> HTTP ${res.status}: ${body.message ?? "no message"}`);
  return body;
}

const ADMIN_ACTION =
  `Administrator action: in Settings → Environments → ${environment}, enable "Required reviewers" with at ` +
  `least one owner-level reviewer, tick "Prevent self-review", untick "Allow administrators to bypass ` +
  `configured protection rules", and set "Deployment branches and tags" to "Selected branches" = main ` +
  `(or "Protected branches only").`;

try {
  assert.ok(environment, "environment name argument is required");
  assert.ok(repo && token, "GITHUB_REPOSITORY and GITHUB_TOKEN are required");

  const env = await gh(`/repos/${repo}/environments/${encodeURIComponent(environment)}`);
  // GitHub environment names are case-insensitive (the stored name may differ in case).
  assert.equal(
    String(env.name).toLowerCase(),
    environment.toLowerCase(),
    `environment name mismatch (GitHub returned "${env.name}")`,
  );
  const rules = env.protection_rules ?? [];
  const reviewers = rules.find((r) => r.type === "required_reviewers");
  const named = (reviewers?.reviewers ?? []).map(
    (r) => `${r.type}:${r.reviewer?.login ?? r.reviewer?.slug ?? r.reviewer?.name ?? "?"}`,
  );
  out(`- Required reviewers: ${named.length ? named.join(", ") : "**none**"}`);
  out(
    `- Prevent self-review: ${reviewers?.prevent_self_review ?? "n/a"}; admins can bypass: ${env.can_admins_bypass ?? "unknown"}`,
  );
  protection(named.length > 0, `${environment} has no required reviewer. ${ADMIN_ACTION}`);
  // Independent approval: the person who starts a release must not approve it, and administrators
  // must not be able to skip the approval.
  protection(
    reviewers?.prevent_self_review === true,
    `${environment} allows self-review (the dispatcher could approve their own release). ${ADMIN_ACTION}`,
  );
  protection(
    env.can_admins_bypass === false,
    `${environment} lets administrators bypass the required reviewer. ${ADMIN_ACTION}`,
  );

  const policy = env.deployment_branch_policy;
  if (!policy) {
    protection(false, `${environment} allows deployment from any branch. ${ADMIN_ACTION}`);
  } else if (policy.protected_branches) {
    out("- Deployment refs: protected branches only");
  } else if (!policy.custom_branch_policies) {
    protection(false, `${environment} has an unrecognised branch policy. ${ADMIN_ACTION}`);
  } else {
    const list = await gh(
      `/repos/${repo}/environments/${encodeURIComponent(environment)}/deployment-branch-policies?per_page=100`,
    );
    const refs = (list.branch_policies ?? []).map((p) => `${p.type ?? "branch"}:${p.name}`);
    out(`- Deployment refs: ${refs.join(", ") || "**none**"}`);
    protection(
      refs.length === 1 && refs[0] === "branch:main",
      `${environment} must deploy from main only. ${ADMIN_ACTION}`,
    );
  }

  if (event === "workflow_dispatch") {
    const perm = await gh(`/repos/${repo}/collaborators/${encodeURIComponent(actor)}/permission`);
    out(`- Dispatching actor: ${actor} (repository role: ${perm.role_name ?? perm.permission})`);
    if (dispatcherOnly) {
      // Non-production: no independent approval is enforced, so only an administrator may start it.
      assert.equal(
        perm.permission,
        "admin",
        `Only a repository administrator may dispatch this release (actor ${actor} is ${perm.permission}).`,
      );
    } else {
      // Production: the independent control is the environment's required reviewer with self-review
      // prevented (verified above), so the dispatcher needs only write access and cannot approve.
      assert.ok(
        ["admin", "maintain", "write"].includes(perm.permission),
        `Dispatcher ${actor} lacks write access (${perm.permission}).`,
      );
      out(
        "- Approval: a required reviewer other than the dispatcher must approve (self-review prevented)",
      );
    }
  } else {
    out(`- Trigger: ${event} (no manual dispatch; environment approval still applies)`);
  }
  out("- Result: **verified**");
  summary();
} catch (error) {
  out(`- Result: **${report ? "not verified (report only)" : "REFUSED"}** — ${error.message}`);
  summary();
  if (!report) {
    console.log(`::error::${error.message}`);
    process.exit(1);
  }
}
