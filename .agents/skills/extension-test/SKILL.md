---
name: extension-test
description: Adds or updates extension tests — Extension Host (Mocha `suite()` / `test()`) and Vitest unit tests (`*.unit.test.ts`). Use when user says 'add test', 'write test', 'test this feature', or 'assert X'.
paths:
  - src/test/**/*.test.ts
---
# Extension Test

## 1. Pick the test type

- **Vitest** (`src/test/<name>.unit.test.ts`) — default for logic where mocking `vscode` is sufficient.
- **Extension Host** (`src/test/<name>.test.ts`) — only when real VS Code, tasks, file watchers, or extension activation are required.

See `.claude/rules/testing-patterns.md` for runner details, coverage floors, and policy tests.

## 2. Where a Host test goes

| File | What's in it |
|---|---|
| `src/test/extension.test.ts` | Extension activation, workspace isolation, fixture materialization, manager detection, shell task lifecycle, tree rendering, native manager smoke |
| `src/test/configuration.test.ts` | Configuration watcher and `monorepoGlob` watcher recreation |
| `src/test/manifestContracts.test.ts` | Command boundary smoke, `nestro.setFilter` guard, manifest contracts, parameterless command invocation |
| `src/test/packageManagerSpawn.test.ts` | Package manager launch with real `npm` |
| `src/test/watcher.test.ts` | `package.json` watcher and workspace folder changes |

Start a new `src/test/<topic>.test.ts` file for a new topic. Keep every test file at or below 800 lines.

## 3. Write a Host test

- Start with `import * as assert from 'assert';` and `import * as vscode from 'vscode';`.
- Use Mocha TDD `suite()` / `test()` and `assert.strictEqual(actual, expected)`.
- Import extension code from source (`'../providers'`, `'../utils'`), never from `out/`.
- Build temporary workspaces via `src/test/fixtures/` and clean them up in teardown; never use fixture helpers that import `vitest`, and never open the repository itself as the test workspace.

```typescript
import * as assert from 'assert';
import * as vscode from 'vscode';
import { COMMAND_IDS } from '../shared';
import { requireExtension } from './fixtures/extensionManifest';

suite('Example Suite', () => {
  suiteSetup(async () => {
    // Channel workspaces start with an empty anchor folder, so activate explicitly.
    const extension = requireExtension();
    await extension.activate();
  });

  test('registers refresh command', async () => {
    const commands = await vscode.commands.getCommands(true);
    assert.strictEqual(commands.includes(COMMAND_IDS.refresh), true);
  });
});
```

## 4. Run

- **Vitest:** `pnpm run test:unit`
- **Extension Host:** `pnpm run test:minimum`, then `pnpm run test:stable`

`pretest:minimum` and `pretest:stable` run `pretest` (`pnpm run build && pnpm run test:compile && pnpm run lint`) automatically before launching Electron. Never run `test:minimum` and `test:stable` concurrently against the same checkout. There is no single-file isolation in Host runs — Mocha executes all `out/test/**/*.test.js` files.

## 5. Common failures

- **`command 'nestro.X' not found`** — verify the ID exists in `COMMAND_IDS` (`src/shared/ids.ts`), `contributes.commands` (`package.json`), and `vscode.commands.registerCommand(...)` in `activate()` (`src/extension.ts`).
- **`pretest` aborts before Electron launches** — fix the lint (`eslint src --max-warnings=0`) or TypeScript error reported by `build` / `test:compile`.
- **Another suite fails unexpectedly** — all `out/test/**/*.test.js` files share the run; ensure tests are order-independent and clean up temporary workspaces/settings.
- **Concurrent channel runs break each other** — loading `.vscode-test.mjs` resets both `minimum` and `stable` channel directories on startup.
