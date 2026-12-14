import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

// Exercise the production authority verifier with a mocked GitHub API.
// No real credentials, external network requests or production changes.
const bootstrap = `
const fixture = JSON.parse(process.env.RELEASE_AUTHORITY_TEST_FIXTURE);
globalThis.fetch = async (url) => {
  const path = new URL(url).pathname;
  let body;
  if (path.endsWith("/environments/afnan-production")) body = fixture.environment;
  else if (path.endsWith("/deployment-branch-policies")) body = fixture.branchPolicies;
  else if (path.endsWith("/collaborators/Babaram977/permission")) body = fixture.permission;
  else return { ok: false, status: 404, json: async () => ({ message: "unexpected mocked URL" }) };
  return { ok: true, status: 200, json: async () => body };
};
`;

const base = () => ({
  environment: {
    name: "afnan-production",
    protection_rules: [
      {
        type: "required_reviewers",
        prevent_self_review: true,
        reviewers: [{ type: "User", reviewer: { login: "Babaram007" } }],
      },
    ],
    can_admins_bypass: false,
    deployment_branch_policy: { protected_branches: false, custom_branch_policies: true },
  },
  branchPolicies: { branch_policies: [{ type: "branch", name: "main" }] },
  permission: { permission: "write" },
});

const check = (fixture, overrides = {}, report = false) => {
  const result = spawnSync(
    process.execPath,
    [
      "--import",
      "data:text/javascript," + encodeURIComponent(bootstrap),
      ".github/scripts/verify-release-authority.mjs",
      "afnan-production",
      ...(report ? ["--report"] : []),
    ],
    {
      encoding: "utf8",
      timeout: 10000,
      env: {
        ...process.env,
        GITHUB_REPOSITORY: "Dripplex-Tech-hub/Afnan-Collection-",
        GITHUB_TOKEN: "test-token-not-a-secret",
        GITHUB_EVENT_NAME: "workflow_dispatch",
        GITHUB_ACTOR: "Babaram977",
        REQUIRED_REVIEWER: "Babaram007",
        RELEASE_STARTER: "Babaram977",
        RELEASE_AUTHORITY_TEST_FIXTURE: JSON.stringify(fixture),
        ...overrides,
      },
    },
  );
  assert.equal(result.error, undefined, String(result.error));
  return { status: result.status, output: result.stdout + result.stderr };
};

test("accepts a properly separated production release", () => {
  const result = check(base());
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /Result: \*\*verified\*\*/);
});

test("rejects administrator bypass enabled", () => {
  const fixture = base();
  fixture.environment.can_admins_bypass = true;
  const result = check(fixture);
  assert.notEqual(result.status, 0);
  assert.match(result.output, /disable administrator bypass/);
});

test("rejects administrator bypass missing or unknown", () => {
  const fixture = base();
  delete fixture.environment.can_admins_bypass;
  assert.notEqual(check(fixture).status, 0);
  fixture.environment.can_admins_bypass = null;
  assert.notEqual(check(fixture).status, 0);
});

test("rejects missing required reviewer", () => {
  const fixture = base();
  fixture.environment.protection_rules[0].reviewers = [];
  assert.notEqual(check(fixture).status, 0);
});

test("rejects disabled self-review prevention", () => {
  const fixture = base();
  fixture.environment.protection_rules[0].prevent_self_review = false;
  assert.notEqual(check(fixture).status, 0);
});

test("rejects deployment branches other than main", () => {
  const fixture = base();
  fixture.branchPolicies.branch_policies = [{ type: "branch", name: "staging" }];
  assert.notEqual(check(fixture).status, 0);
});

test("rejects unexpected dispatching account", () => {
  assert.notEqual(check(base(), { GITHUB_ACTOR: "Babaram007" }).status, 0);
});

test("rejects dispatcher without write access", () => {
  const fixture = base();
  fixture.permission.permission = "read";
  assert.notEqual(check(fixture).status, 0);
});

test("report-only CI mode identifies bypass without failing", () => {
  const fixture = base();
  fixture.environment.can_admins_bypass = true;
  const result = check(fixture, {}, true);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /not verified \(report only\)/);
});
