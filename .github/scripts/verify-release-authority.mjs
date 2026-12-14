// Release authority check for Afnan production (deploy and migration workflows).
//
// Owner decision 2026-12-14: production needs two separate people. The release STARTER dispatches the
// run; the required REVIEWER approves it in the protected GitHub environment, with "Prevent
// self-review" on so the starter can never approve their own run. An admin-only or hard-coded
// dispatcher check is not an equivalent substitute for that independent approval, so this script
// verifies GitHub's own server-side environment protection at run time and fails closed if any of it
// is missing or cannot be read.
//
// Checked (from the environment named in argv[2]):
//   1. Required reviewers include REQUIRED_REVIEWER (user).
//   2. Prevent self-review is enabled.
//   3. Deployments are allowed from the main branch only.
//   4. On a manual dispatch: the actor is RELEASE_STARTER, holds write access or higher, and is not one
//      of the environment's reviewers.
//   5. Administrators cannot bypass the environment's protection rules (can_admins_bypass is false;
//      true or unreadable refuses).
//
// Adapted from PR #66 (environment verification). Never edit this check to pass without the
// equivalent server-side protection in place.
//
// Usage: node verify-release-authority.mjs <environment> [--report]
//   --report  print what is configured and never fail (pull-request and push CI evidence only)
import assert from "node:assert/strict";
import fs from "node:fs";

const [environment, mode] = process.argv.slice(2);
const report = mode === "--report";
const {
  GITHUB_REPOSITORY: repo,
  GITHUB_TOKEN: token,
  GITHUB_ACTOR: actor,
  GITHUB_EVENT_NAME: event,
  REQUIRED_REVIEWER: requiredReviewer,
  RELEASE_STARTER: releaseStarter,
} = process.env;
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
const problems = [];
const need = (ok, message) => {
  if (!ok) problems.push(message);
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
  `Administrator action: in Settings → Environments → ${environment}, set "Required reviewers" to ` +
  `${requiredReviewer}, tick "Prevent self-review", untick "Allow administrators to bypass configured ` +
  `protection rules", and set "Deployment branches and tags" to "Selected branches" = main.`;

try {
  assert.ok(environment, "environment name argument is required");
  assert.ok(repo && token, "GITHUB_REPOSITORY and GITHUB_TOKEN are required");
  assert.ok(
    requiredReviewer && releaseStarter,
    "REQUIRED_REVIEWER and RELEASE_STARTER are required",
  );
  assert.notEqual(
    requiredReviewer.toLowerCase(),
    releaseStarter.toLowerCase(),
    "the release starter and the required reviewer must be different accounts",
  );
  out(`- Expected: starter **${releaseStarter}**, required reviewer **${requiredReviewer}**`);

  const envPath = `/repos/${repo}/environments/${encodeURIComponent(environment)}`;
  const env = await gh(envPath);
  // GitHub environment names are case-insensitive (the stored name may differ in case).
  assert.equal(
    String(env.name).toLowerCase(),
    environment.toLowerCase(),
    `environment name mismatch (GitHub returned "${env.name}")`,
  );

  const reviewers = (env.protection_rules ?? []).find((r) => r.type === "required_reviewers");
  const users = (reviewers?.reviewers ?? [])
    .filter((r) => r.type === "User")
    .map((r) => String(r.reviewer?.login ?? ""));
  const teams = (reviewers?.reviewers ?? [])
    .filter((r) => r.type === "Team")
    .map((r) => String(r.reviewer?.slug ?? r.reviewer?.name ?? "?"));
  out(
    `- Required reviewers: ${[...users.map((u) => `user:${u}`), ...teams.map((t) => `team:${t}`)].join(", ") || "**none**"}`,
  );
  need(
    users.some((u) => u.toLowerCase() === requiredReviewer.toLowerCase()),
    `${environment} does not require ${requiredReviewer} as a reviewer.`,
  );

  out(`- Prevent self-review: ${reviewers?.prevent_self_review ?? "n/a"}`);
  need(reviewers?.prevent_self_review === true, `${environment} does not prevent self-review.`);

  out(`- Admins can bypass protection: ${env.can_admins_bypass ?? "unknown"}`);
  need(
    env.can_admins_bypass === false,
    `${environment} lets administrators bypass its protection rules (or the setting is unreadable).`,
  );

  const policy = env.deployment_branch_policy;
  if (!policy) {
    need(false, `${environment} allows deployment from any branch.`);
  } else if (policy.protected_branches) {
    out("- Deployment refs: protected branches only");
    need(false, `${environment} must allow main only, not every protected branch.`);
  } else if (!policy.custom_branch_policies) {
    need(false, `${environment} has an unrecognised branch policy.`);
  } else {
    const list = await gh(`${envPath}/deployment-branch-policies?per_page=100`);
    const refs = (list.branch_policies ?? []).map((p) => `${p.type ?? "branch"}:${p.name}`);
    out(`- Deployment refs: ${refs.join(", ") || "**none**"}`);
    need(
      refs.length === 1 && refs[0] === "branch:main",
      `${environment} must deploy from main only.`,
    );
  }

  if (event === "workflow_dispatch") {
    out(`- Dispatching actor: ${actor}`);
    need(
      String(actor).toLowerCase() === releaseStarter.toLowerCase(),
      `Only ${releaseStarter} may start an ${environment} release (actor: ${actor}).`,
    );
    const perm = await gh(`/repos/${repo}/collaborators/${encodeURIComponent(actor)}/permission`);
    out(`- Actor repository role: ${perm.role_name ?? perm.permission}`);
    need(
      ["write", "maintain", "admin"].includes(perm.permission),
      `${actor} needs write access or higher to start a release (has ${perm.permission}).`,
    );
    need(
      !users.some((u) => u.toLowerCase() === String(actor).toLowerCase()),
      `${actor} is a reviewer of ${environment}; the starter must be someone else.`,
    );
  } else {
    out(
      `- Trigger: ${event} (no manual dispatch; the environment's required reviewer still applies)`,
    );
  }

  if (problems.length) {
    for (const p of problems) out(`- Missing: ${p}`);
    throw new Error(`${problems.join(" ")} ${ADMIN_ACTION}`);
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
