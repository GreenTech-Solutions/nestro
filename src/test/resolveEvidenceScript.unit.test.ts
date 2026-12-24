import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const script = resolve(import.meta.dirname, '../../.github/scripts/release/resolve-evidence.sh');
const firstExisting = (...candidates: string[]): string | undefined => candidates.find(candidate => existsSync(candidate));
const bash = firstExisting('/bin/bash', '/usr/bin/bash') ?? 'bash';
const hasShellTools = existsSync(bash) && firstExisting('/usr/bin/jq', '/usr/local/bin/jq', '/opt/homebrew/bin/jq') !== undefined;

interface Artifact {
  readonly id: number;
  readonly name: string;
  readonly expired: boolean;
}

interface Outcome {
  readonly output: string;
  readonly request: string;
  readonly status: number | null;
  readonly stderr: string;
}

const artifact = (id: number, name: string, expired = false): Artifact => ({ id, name, expired });

function resolveEvidence(artifacts: readonly Artifact[], runId = '42'): Outcome {
  const root = mkdtempSync(join(tmpdir(), 'nestro-resolve-evidence-'));
  try {
    const output = join(root, 'output');
    const request = join(root, 'request');
    const response = join(root, 'response.json');
    writeFileSync(output, '');
    writeFileSync(response, JSON.stringify({ total_count: artifacts.length, artifacts }));
    writeFileSync(join(root, 'gh'), `#!/usr/bin/env bash\nprintf '%s ' "$@" > '${request}'\ncat '${response}'\n`);
    chmodSync(join(root, 'gh'), 0o755);
    const result = spawnSync(bash, [script], {
      encoding: 'utf8',
      input: '',
      env: {
        PATH: `${root}${delimiter}${process.env.PATH ?? ''}`,
        GITHUB_OUTPUT: output,
        GITHUB_REPOSITORY: 'owner/repo',
        SOURCE_CI_RUN_ID: runId,
      },
    });
    return {
      output: readFileSync(output, 'utf8'),
      request: existsSync(request) ? readFileSync(request, 'utf8').trim() : '',
      status: result.status,
      stderr: result.stderr,
    };
  }
  finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe.skipIf(!hasShellTools)('evidence artifact resolution script', () => {
  it('finds the artifact that an earlier attempt of the same run built', () => {
    const outcome = resolveEvidence([artifact(7, 'verify-evidence-42-2')]);

    expect(outcome.status, outcome.stderr).toBe(0);
    expect(outcome.output).toBe('artifact-id=7\n');
    expect(outcome.request).toBe('api repos/owner/repo/actions/runs/42/artifacts?per_page=100');
  });

  it('takes the newest attempt by number, not by name or position', () => {
    const outcome = resolveEvidence([artifact(3, 'verify-evidence-42-10'), artifact(9, 'verify-evidence-42-9'), artifact(1, 'verify-evidence-42-2')]);

    expect(outcome.status, outcome.stderr).toBe(0);
    expect(outcome.output).toBe('artifact-id=3\n');
  });

  it.each([
    ['no artifact at all', []],
    ['another run whose id starts the same', [artifact(1, 'verify-evidence-421-1')]],
    ['a malformed attempt', [artifact(1, 'verify-evidence-42-1-extra'), artifact(2, 'verify-evidence-42-0')]],
    ['another artifact kind', [artifact(1, 'release-candidate-42-1')]],
  ])('fails without an output for %s', (_name, artifacts) => {
    const outcome = resolveEvidence(artifacts);

    expect(outcome.status).toBe(1);
    expect(outcome.output).toBe('');
    expect(outcome.stderr).toContain('no evidence artifact');
  });

  it('fails instead of falling back when the newest artifact has expired', () => {
    const outcome = resolveEvidence([artifact(1, 'verify-evidence-42-1'), artifact(2, 'verify-evidence-42-2', true)]);

    expect(outcome.status).toBe(1);
    expect(outcome.output).toBe('');
    expect(outcome.stderr).toContain('verify-evidence-42-2 has expired');
  });

  it('rejects a malformed run id before any request', () => {
    const outcome = resolveEvidence([artifact(1, 'verify-evidence-42-1')], '42/../43');

    expect(outcome.status).toBe(1);
    expect(outcome.request).toBe('');
    expect(outcome.stderr).toContain('verification run ID is malformed');
  });
});