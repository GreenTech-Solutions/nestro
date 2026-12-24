#!/usr/bin/env bash
# Publishes the id of the newest evidence artifact of the verification run as a step output.
set -euo pipefail

# shellcheck source-path=SCRIPTDIR source=candidate-lib.sh
source "$(dirname "$0")/candidate-lib.sh"

require_match "$SOURCE_CI_RUN_ID" '^[1-9][0-9]*$' 'verification run ID'
prefix="$(contract_value '.artifactPrefixes.verifyEvidence')$SOURCE_CI_RUN_ID-"
artifacts="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$SOURCE_CI_RUN_ID/artifacts?per_page=100")"
# A rerun of failed jobs keeps the artifact of the attempt that built it, so the newest attempt wins.
newest="$(jq -c --arg prefix "$prefix" '
  [.artifacts[]
    | select(.name | startswith($prefix))
    | . + {attempt: (.name | ltrimstr($prefix))}
    | select(.attempt | test("^[1-9][0-9]*$"))]
  | max_by(.attempt | tonumber) // empty' <<<"$artifacts")"
[ -n "$newest" ] || { echo "verification run $SOURCE_CI_RUN_ID has no evidence artifact" >&2; exit 1; }
[ "$(jq -r '.expired' <<<"$newest")" = false ] || { echo "evidence artifact $(jq -r '.name' <<<"$newest") has expired" >&2; exit 1; }
artifact_id="$(jq -r '.id' <<<"$newest")"
require_match "$artifact_id" '^[1-9][0-9]*$' 'evidence artifact ID'
echo "Using $(jq -r '.name' <<<"$newest")"
printf 'artifact-id=%s\n' "$artifact_id" >> "$GITHUB_OUTPUT"
