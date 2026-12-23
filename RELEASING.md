# Releasing Nestro

A green `Verify` run on `master` is a precondition for a release, not proof that one happened
correctly. Nobody may call a release finished on that signal alone. This runbook is the actual
release gate: every step below needs a name in the **Owner** column and something recorded in
the **Evidence** column before the release is considered done. Section 8 gives a per-release
template for collecting that evidence.

It complements the other project documents rather than repeating them: [CONTRIBUTING.md](CONTRIBUTING.md)
covers day-to-day development and the full `scripts` table, [ARCHITECTURE.md](ARCHITECTURE.md)
covers the extension's own runtime design, and [SECURITY.md](SECURITY.md) covers the threat
model. This document is only about getting a reviewed commit onto the Visual Studio Marketplace
and Open VSX safely and verifiably.

## Pipeline at a glance

```
push to master
  └─ Verify (.github/workflows/ci.yml)
       quality → extension-host → package → packaged-smoke → required
       │
       ├─ workflow_run(success) ──▶ Release candidate (.github/workflows/release-candidate.yml)
       │                              builds dist/release-candidate/candidate.json + VSIX + SBOM +
       │                              provenance; uploads it only if v<package.json version> has
       │                              no tag yet
       │
       └─ workflow_run(success) ──▶ Release prepare (.github/workflows/release-prepare.yml)
                                      opens PR release/v<version> (package.json +
                                      CHANGELOG.md) and re-dispatches Verify on its head — that
                                      dispatched run does not count toward the required check

release/v<version> merges into master once its pull_request Verify run is approved and green (§1.7)
  └─ new push to master re-enters the pipeline above; this time Release candidate's uploaded
     candidate has a version nothing has tagged yet

Release candidate run succeeds
  └─ workflow_run(success) ──▶ Release dispatch (.github/workflows/release-dispatch.yml)
                                 creates/verifies tag v<version> on the candidate's source SHA,
                                 then workflow_dispatch's .github/workflows/release.yml on that tag

Release dispatch starts Release (.github/workflows/release.yml) on that tag through
workflow_dispatch — release.yml has no tag-push trigger and needs the artifact_id and
candidate_run_id inputs, so pushing a tag by hand publishes nothing
  └─ job `publish` (environment: release, required reviewer gate) verifies the candidate,
     verifies the GitHub attestation, publishes to the Marketplace (GitHub OIDC trusted publishing)
     and to Open VSX (stored token), then compares both freshly published copies against the candidate
  └─ job `finalize` creates the GitHub Release and attaches the VSIX, manifest, digest, SBOM,
     provenance and candidate.json
```

Only one step above needs a human to act without a workflow prompting them: the
`release/v<version>` pull request — approving its held `Verify` run, then reviewing and
merging it (§1.7). Everything else is either fully automated or paused on the protected
`release` environment's required-reviewer approval (§5).

If an open `release/v*` pull request was built on an older `master`, Release prepare's
`Reject competing release pull requests` step fails with
`existing release pull request is stale relative to the verified master SHA`. To recover, close
that pull request, delete its `release/vX.Y.Z` branch, then re-run the failed Release prepare run.

## 1. Prerequisites

| # | Step | Owner | Evidence |
|---|---|---|---|
| 1.1 | Confirm you are an authorized releaser: the person who approves the `release` GitHub environment's required-reviewer gate (§5). Today that reviewer is the repository owner. | Repository owner | Environment protection rule (GitHub → Settings → Environments → `release`) |
| 1.2 | Work happens on `master`; the thing that eventually gets tagged is a commit on `master`, reached either directly or by merging `release/v<version>`. | Releaser | `git log --oneline -1 origin/master` |
| 1.3 | Use the pinned toolchain, not "latest": Node `24.19.0` ([.nvmrc](.nvmrc)) and pnpm `11.20.0` (`packageManager` in [package.json](package.json)). CI pins the same Node version via `node-version-file: .nvmrc` in every job that checks out the repository (`release.yml` installs no Node at all). | Releaser | `node -v`, `pnpm -v` output |
| 1.4 | Clean tree on the commit you intend to ship. | Releaser | `git status --short` (empty) |
| 1.5 | Every gate in the `Verify` workflow's `required` job is green for that exact commit: `required` (job id) needs `quality`, `extension-host`, `package` and `packaged-smoke` and fails if any of them is not `success` (`.github/workflows/ci.yml`). The README `Verify` badge mirrors this same job (`ci.yml` on `master`; see §6 for when it can read as broken even though the pipeline is fine). | CI, confirmed by releaser | Verify run URL, `required` job conclusion |
| 1.6 | No open security advisory blocks the release. | Repository owner | Private vulnerability reporting inbox, checked empty or triaged |
| 1.7 | When Release prepare has opened `release/v<version>`, approve the pending `Verify` run on the pull request (Release prepare opens it with the workflow's `GITHUB_TOKEN`, so GitHub creates its `pull_request` runs as "Action required" on every release; someone with write access starts them with **Approve workflows to run** in the pull request's merge box), wait for `Verify / Required` to pass on the pull request, then review and merge. This is the only human step the `release` environment gate does not cover; nothing is tagged until the merged commit passes Verify again. | Releaser | URL of the approved `Verify` run and URL of the merged `release/v<version>` pull request |

## 2. Verified SHA and artifact identity

Every workflow in the chain re-derives its own "expected SHA" from the previous stage and
asserts `git rev-parse HEAD` equals it immediately after checkout — nothing downstream trusts a
ref name alone:

- `ci.yml` sets `env.EXPECTED_SHA: ${{ github.sha }}`; the four building jobs (`quality`,
  `extension-host`, `package`, `packaged-smoke`) check out that ref and run
  `test "$(git rev-parse HEAD)" = "$EXPECTED_SHA"`; `required` only aggregates their results.
- `release-candidate.yml` and `release-prepare.yml` set `env.SOURCE_SHA:
  ${{ github.event.workflow_run.head_sha }}`, call `gh api repos/.../actions/runs/$SOURCE_CI_RUN_ID`
  to confirm that run's `head_sha`/`head_branch`/`event`/`conclusion` before trusting it, then
  check out and re-assert identity the same way.
- `release-dispatch.yml` re-verifies the completed "Release candidate" run via the API before
  creating (or verifying an existing) tag `v<version>` pointing at that exact `source_sha`.
- `release.yml` (`publish` job) re-derives the candidate from `candidate.json` and checks
  `GITHUB_REF = refs/tags/v<version>` plus the tag's target commit against `sourceSha`.
- The candidate check is one script, `.github/scripts/release/verify-candidate.sh`, shared by the
  dispatch (`dispatch` mode) and publish (`publish` mode) jobs; the `finalize` job reuses its bundle
  checks through `candidate-lib.sh`. All values (bundle file names, key list, schema versions,
  workflow names, signer path) come from `.github/release-contract.json`.

### Artifacts and where they come from

| Artifact | Produced by | Files | Uploaded as |
|---|---|---|---|
| Verify evidence | `ci.yml` job `package`, into `$CI_ARTIFACT_DIR` (`dist/ci`) | `*.vsix`, `*.vsix.manifest.txt`, `*.vsix.sha256` (from `pnpm run check:vsce`), `evidence.json` (from `pnpm run ci:evidence`), `sbom.json` + `provenance.json` (from `pnpm run release:provenance`) | `verify-evidence-<run_id>-<run_attempt>`, retained 7 days; the attempt is the one that ran `package`, so rerunning only failed jobs keeps the earlier number and `resolve-evidence.sh` picks the newest |
| GitHub attestation | `ci.yml` job `package`, step "Attest the exact VSIX subject" (`actions/attest-build-provenance`), only on `push` to `master` | a signed provenance attestation on the VSIX subject digest | attached to the workflow run, verified later with `gh attestation verify` |
| Release candidate | `release-candidate.yml`, `pnpm run release:candidate --artifact-dir dist/ci --out-dir dist/release-candidate` | the same VSIX/manifest/sha256/sbom/provenance plus `candidate.json` (schema version and key list: `candidateKeys` and `schemaVersions` in `.github/release-contract.json`) | `release-candidate-<version>-<sourceSha>`, retained 90 days, only when `v<version>` has no tag yet |
| GitHub Release | `release.yml` job `finalize` | `<name>.vsix`, `.manifest.txt`, `.sha256`, `sbom.json`, `provenance.json`, `candidate.json` | attached to the `v<version>` GitHub Release |

Recompute and compare digests by hand instead of trusting the number in a JSON file:

```sh
shasum -a 256 <name>-<version>.vsix          # compare against the .sha256 sidecar's first field
shasum -a 256 sbom.json provenance.json      # compare against candidate.json's *Sha256 fields
```

`release.yml`'s "Verify protected candidate attestation" step does the attestation half for you
on every release (`gh attestation verify <vsix> --repo <repo> --signer-workflow
<repo>/.github/workflows/ci.yml --source-ref refs/heads/master --source-digest <sourceSha from
candidate.json>`); run the same command yourself against a downloaded VSIX if you want to re-check
it independently.

### Size and file-count budget

`pnpm run check:vsce` (backed by `src/tools/vsixPolicy.ts`) rejects a package that exceeds the
measured baseline plus headroom: the compressed size budget and the packaged file count budget are
derived from `vsixBudget` in `.github/release-contract.json` (baseline plus headroom). It also runs the
allowlist/forbidden-class/secret-pattern checks described in `src/tools/vsixPolicy.ts` over the
exact package `vsce` produced. The post-publish comparison in §6 applies these same two budgets
the same way: the file count is the entries under `extension/` (the two `vsce` metadata entries do
not count) and the byte budget is the size of the `.vsix` file itself. Changing a budget is a
separate, reviewed commit that edits `.github/release-contract.json` and the matching literals in
the `release.yml` comparison step (`pnpm run ci:policy` fails until they agree), not something to
adjust ad hoc during a release.

## 3. Audits and signatures

`audit:dependencies`, `audit:signatures`, `ci:policy` and `check:vsce` (below the table) can be run
locally; the `quality` job in `ci.yml` runs the first three on every `Verify` run. The other four
scripts are CI-only: they need the environment variables the workflows export (`CI_*`,
`PROVENANCE_*`, `RELEASE_*`) and a real artifact directory, and `release:prepare` rewrites files in
the working tree — do not run them by hand on a release commit.

| Script | Usage | What it verifies | Evidence lands in |
|---|---|---|---|
| `pnpm run audit:dependencies` | no arguments (an extra argument is a hard error) | Runs `pnpm audit --prod --json` and `pnpm audit --json`: no advisory at Moderate or above in a production (bundled) dependency and no Critical advisory anywhere; every other advisory is printed as a warning (`::warning` in GitHub Actions). A registry error, empty, malformed, or inconsistent report is rejected rather than read as a pass. | CLI stdout/stderr |
| `pnpm run audit:signatures` | no arguments (an extra argument is a hard error) | `pnpm audit signatures --json` and validates the report shape itself: every audited package carried a verified registry signature; an empty, malformed, mismatched-count, or plain-advisory report is rejected rather than read as a pass. | CLI stdout/stderr |
| `pnpm run ci:policy` | no arguments | The pinned action SHAs in every `.github/workflows/*.yml` file against the reviewed-actions registry (`.github/reviewed-actions.json`), `CODEOWNERS`, the Dependabot config, `.releaserc.json`, and the structural policy of all five workflow files (secret boundaries, `id-token` scoping, environment scoping, permission scoping, exact publish-step shape), and the publishing tool pinned in `.github/publish-tool/` (manifest and lockfile). | CLI stdout/stderr |
| `pnpm run ci:evidence --out-dir <relative-directory>` | exactly `--out-dir <dir>` | Well-formed CI identity for the current run (full 40-char commit SHA, positive-integer run id/attempt, an `eventName`, the VSIX file name and digest) and writes `evidence.json` (`releaseEligible: false` always — this file is never itself release authority). | `<out-dir>/evidence.json` |
| `pnpm run release:provenance --artifact-dir <relative-directory>` | exactly `--artifact-dir <dir>` | Builds the SBOM (`sbom.json`, runtime dependency list) and the provenance evidence file (`provenance.json`: source SHA, CI run id/attempt, event name, artifact digest, attestation subject/digest, signer workflow) for the artifact already in that directory. | `<artifact-dir>/sbom.json`, `<artifact-dir>/provenance.json` |
| `pnpm run release:prepare --out-dir <relative-directory>` | exactly `--out-dir <dir>`; requires `RELEASE_REPOSITORY_URL` | Computes the next semantic-release version and changelog entry from commit history. **Mutating:** when a release is needed it rewrites `package.json` and `CHANGELOG.md` in the working tree; only `release-prepare.yml` runs it, to draft the version PR. | `<out-dir>/notes.md` and the tool's own release-needed/version outputs |
| `pnpm run release:candidate --artifact-dir <dir> --out-dir <dir>` | exactly `--artifact-dir <dir> --out-dir <dir>` | Builds and validates `candidate.json` (see §2) from verified evidence plus the package version, and copies the VSIX/manifest/digest/SBOM/provenance into the candidate bundle. | `<out-dir>/candidate.json` plus the copied artifact files |

`pnpm run check:vsce --out-dir <relative-directory> --require-clean-worktree` (§2, `src/tools/verifyVsix.ts`)
belongs in this list operationally even though it is a packaging check, not an audit: it also
compiles the verifier first (`pnpm run test:compile`) and refuses to run against a dirty tree
when `--require-clean-worktree` is passed, exactly as `ci.yml`'s `package` job does.

## 4. Packaged smoke

`pnpm run test:packaged --artifact-dir <directory> --expected-sha <40-char-sha> --channel
<minimum|stable>` (`src/test/packagedSmokeCli.ts`) installs the produced VSIX into a real VS Code
Extension Host and confirms it activates. `ci.yml`'s `packaged-smoke` job runs it across a
`ubuntu-latest` / `windows-latest` / `macos-latest` × `minimum` / `stable` matrix (six runs),
downloading the exact `verify-evidence-*` artifact by id rather than by name.

The Extension Host suites (locally `pnpm run test:minimum` / `pnpm run test:stable`; the
`extension-host` job runs the same suites through `pnpm exec vscode-test --label <channel>`) run in
the `extension-host` job, across the same OS matrix, but against the unpackaged build rather than
the installed VSIX — both matrices must be green before `required` passes (§1.5).

## 5. Environment approval and publish

`release.yml`'s `publish` job declares `environment: release` and only runs when
`github.ref` starts with `refs/tags/v`. The protected `release` environment (configured in
GitHub, not in a workflow file) requires an approving review before the job proceeds, restricts
deployment to tags matching `v*`, and does not allow an administrator bypass. The workflow's own
`concurrency: { group: release, cancel-in-progress: false }` means a second release cannot start
mid-publish and cannot cancel one in flight.

What the `publish` job does today, once approved:

1. Checks out only `.github/scripts`, `.github/release-contract.json`, `.github/publish-tool` and
   `.nvmrc` (sparse, non-cone) into `reviewed-source/` at `github.sha` — the commit of the tag the
   workflow was dispatched on, the same commit that defines the workflow file itself — with
   `persist-credentials: false`. It is the only checkout in the job and its first step, so it
   precedes every credential step. The shell steps then run as
   `bash reviewed-source/.github/scripts/release/<script>.sh`: `verify-run.sh` re-verifies
   the candidate run, `verify-candidate.sh publish` re-verifies the artifact and `candidate.json` (§2;
   it also asserts that `github.sha` equals the manifest's `sourceSha`, i.e. the scripts that ran are
   the released commit), and `verify-attestation.sh` runs `gh attestation verify` against the GitHub
   attestation created in `ci.yml`. None of these steps receives a registry credential.
2. Publishes to the Visual Studio Marketplace with GitHub OIDC trusted publishing and no stored
   secret. The reviewed `actions/setup-node` (SHA and tag pinned in `.github/reviewed-actions.json`)
   installs the Node.js version in `.nvmrc` with `package-manager-cache: false` and no `cache`
   input. `npm ci --ignore-scripts --no-audit --no-fund --prefix reviewed-source/.github/publish-tool`
   then installs the tool pinned by `.github/publish-tool/package-lock.json` (one dependency,
   `@vscode/vsce` at the exact version of the root `devDependencies`; every locked package carries an
   npmjs `resolved` URL and a `sha512` integrity). `publish-marketplace.sh` checks that the
   installed `@vscode/vsce` version equals the pin and runs `vsce publish --oidc --packagePath
   <verified .vsix> --skip-duplicate`. The step passes only `VSIX_PATH`; there is no `--pat`, no
   `secrets.*` reference and no fallback: without the job's OIDC token, or without a matching policy
   on the Marketplace side, the step fails.
3. Publishes to Open VSX with `HaaLeo/publish-vscode-extension` (SHA and tag pinned in
   `.github/reviewed-actions.json`), passing the token through a step-level `env:` block —
   `env: OVSX_PAT: ${{ secrets.OVSX_PAT }}`, `with: pat: ${{ env.OVSX_PAT }}` —
   `registryUrl: https://open-vsx.org`, `skipDuplicate: true`.
4. Downloads both freshly published copies and compares them against the candidate (§6).

`release-dispatch.yml` and the `finalize` job take the same first-step sparse checkout at `github.sha`
(`persist-credentials: false`). The scripts therefore come from the commit that defines the running workflow
file, which is no less trusted than the workflow itself, and never from a commit that is still being
validated. The checkout is the only place a release job fetches repository content.

Marketplace trusted publishing (current as of 2026-11-10):

- The Marketplace authenticates the job by its GitHub OIDC token. The policy lives on the
  publisher's **Trusted Publishing** page and is owned by the repository owner, not by any file in
  this repository: GitHub owner `GreenTech-Solutions`, repository `nestro`, workflow `release.yml`,
  environment `release`. A workflow, repository, or environment rename needs the policy updated
  first, or the Marketplace step fails.
- The publish job is the only job in any release workflow with `permissions: id-token: write` (the
  workflow-level `permissions` stay `{}`); `ci.yml`'s `package` job holds the same permission only
  for the GitHub attestation. `ci:policy` rejects `id-token` anywhere else in the four release
  workflows, any reference to `VSCE_PAT` in them, and any drift of the install or publish steps.
- Updating the publishing tool: bump `@vscode/vsce` in the root `devDependencies`, set the same exact
  version in `.github/publish-tool/package.json`, and regenerate the lockfile in that directory with
  `npm install --package-lock-only --ignore-scripts --registry=https://registry.npmjs.org/`.
  `ci:policy` fails while the two versions differ or the lockfile is incomplete. Dependabot does not
  cover this directory. `@vscode/vsce` ≥ `4.1.0` is required (4.0.0 does not complete the token
  exchange) and needs Node.js ≥ 22.
- The repository secret `VSCE_PAT` is no longer used by any workflow. The owner deletes it after the
  first release that publishes through OIDC succeeds. Azure DevOps retires global PATs on
  2026-12-01, so reverting to the PAT-based Marketplace step is possible only before that date.
- `OVSX_PAT` is rotated on a fixed 180-day cadence by the repository owner; last rotated
  2026-09-17, next rotation due 2027-03-16.

## 6. Post-publish verification

`release.yml`'s own "Compare post-publish registry copies" step already runs this automatically,
in the same job right after both publishes, downloading both copies at the URLs shown below. Both
registries scan a new extension/version before serving it, so the step retries each download for
up to about 15 minutes before giving up:

```
Marketplace: https://marketplace.visualstudio.com/_apis/public/gallery/publishers/greentech-solutions/vsextensions/nestro/<version>/vspackage
Open VSX:    https://open-vsx.org/api/greentech-solutions/nestro/<version>/file/greentech-solutions.nestro-<version>.vsix
```

The automated step downloads both (capped at the §2 size budget, HTTPS-only, bounded redirects/retries), parses each as a real
ZIP (§2 file-count budget, size caps, no unsafe paths, no symlinks), checks the packaged `package.json`
identity against the outer `extension.vsixmanifest` identity, and accepts the copy only if it is
either byte-identical to the candidate or an "accepted explicit registry re-pack" — same identity
and the same normalized per-entry SHA-256 manifest, even if the registry re-zipped the container.
A mismatch fails the release job.

Do this again yourself, independently and later — the automated check only proves the registries
served back the right bytes the moment they were asked, not that the listing itself is correct or
that nothing changed afterward:

1. Re-download both URLs above (`curl -L --compressed -o marketplace.vsix ...`, `curl -L --compressed -o openvsx.vsix ...`)
   and `shasum -a 256` them against the GitHub Release asset.
2. `.github/scripts/release/compare-published.py` implements exactly the identity/normalized-manifest
   comparison above (stdlib only). Run it against the files from step 1:
   `python3 -I .github/scripts/release/compare-published.py compare <candidate.vsix> marketplace.vsix openvsx.vsix`
   — it exits non-zero with the reason on any mismatch.
3. Open both listing pages and check: the published version number, the rendered README, all
   four screenshots, and the repository/issues/homepage links.
4. Check the README `Verify` badge (`https://img.shields.io/github/actions/workflow/status/GreenTech-Solutions/nestro/ci.yml?branch=master&label=verify`)
   reads green. It reads "repo or workflow not found" until a `Verify` run has actually completed
   on `master` for that workflow file — if `.github/workflows/ci.yml` and the README badge line
   are ever pushed apart, push the workflow file first (or in the same push) so the badge never
   points at a run that cannot exist yet.

## 7. Rollback and escalation

- **semantic-release cannot be undone.** The version-bump commit and the `CHANGELOG.md` entry it
  produced stay in `master`'s history; reverting the commit does not un-happen the release.
- **Marketplace and Open VSX version numbers cannot be reused.** Once `v<version>` is published,
  a future release must pick a new, higher version — never re-publish or overwrite the same
  number.
- **The safe path after a bad release is a fix-forward patch release**, not a rollback: fix the
  problem, let semantic-release cut the next patch version, and publish that.
- **`vsce unpublish` removes the entire extension listing**, not one version — last resort only,
  requires an explicit repository-owner decision, and is not part of any automated workflow here.
- **Open VSX removal is not self-service**; it needs an admin request to the Open VSX team.
- **Deleting the GitHub Release or the `v<version>` tag does not retract anything already
  published** to either registry — the packages remain live regardless.
- **Escalate to the repository owner** for any of the above. Record what happened, when, which
  version was affected, and the decision taken, using the evidence table in §8.

## 8. Evidence locations

| Kind | Where |
|---|---|
| Verify evidence artifact | GitHub Actions run page for the `Verify` workflow → Artifacts → `verify-evidence-<run_id>-<run_attempt>` (7-day retention) |
| Release candidate artifact | GitHub Actions run page for the `Release candidate` workflow → Artifacts → `release-candidate-<version>-<sourceSha>` (90-day retention) |
| GitHub attestation | `gh attestation verify <file> --repo <owner>/<repo>` against any downloaded VSIX, or the run page for the `Verify` workflow's `package` job |
| GitHub Release | `https://github.com/<owner>/<repo>/releases/tag/v<version>` — VSIX, manifest, sha256, SBOM, provenance, candidate.json |
| Workflow run URLs | Record all four: `Verify`, `Release candidate`, `Release dispatch`, `Release` |

Per-release checklist template — copy this table into the release record and fill it in:

| Item | Evidence link / value | Checked by | Date |
|---|---|---|---|
| Version pull request: approved `Verify` run + merge (§1.7) | | | |
| Verify run on the tagged commit (`required` green, §1.5) | | | |
| Release candidate run + `candidate.json` digest | | | |
| Tag `v<version>` → source SHA | | | |
| `release` environment approval | | | |
| Marketplace publish confirmed | | | |
| Open VSX publish confirmed | | | |
| Post-publish digest/manifest re-check (§6) | | | |
| Marketplace/Open VSX listing check (§6) | | | |
| GitHub Release assets complete | | | |

## Release is done when

- The `required` job was green on the exact commit that got tagged (§1).
- `candidate.json`'s SHA, run ids and digests were verified, not assumed (§2).
- Dependency and signature audits, and the CI/release workflow policy, all passed (§3).
- Packaged smoke and both Extension Host channels passed on every platform in the matrix (§4).
- A human approved the `release` environment deployment for that specific tag (§5).
- Both registries were compared against the candidate automatically, **and** re-checked
  independently afterward, including the listing pages themselves (§6).
- Every row in the §8 evidence table has a link or value, a name, and a date.

Anything short of all seven is an unfinished release, whatever the badges say.
