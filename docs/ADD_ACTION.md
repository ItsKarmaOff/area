# How to add an Action

This document explains how to create and register a new Action for Area. It covers the required contract, where to place code in this monorepo, testing and publishing tips, and a runnable example.

## Goal / scope

- An Action is a reusable unit that performs some operation when executed by a Flow.
- Actions are paired with a Service integration (for example: GitHub action, Google Calendar action).

## Contract (shape & runtime)

- Each Action package must export a structured descriptor and an execution function that the server can call.
- Minimal properties every Action should provide:
  - `id`: unique string identifier for the action (kebab-case, e.g. "github-create-issue").
  - `name`: human-friendly name.
  - `description`: short explanation of what the action does.
  - `service`: string id of the service this action belongs to (e.g. "github").
  - `inputs`: array of input descriptors (name, type, required, description, default).
  - `outputs`: optional description of produced outputs.
  - `run(context, inputs)`: async function implementing the action. Signature details below.

## Run signature

- `async function run(context, inputs)`
  - `context`: runtime context provided by the server. Typical fields:
    - `userId` or actor info (to access stored credentials)
    - `logger`
    - `services`: helper client providers (for network, DB access, etc.)
    - `flowId`, `nodeId` (optional metadata)
  - `inputs`: object containing the action inputs validated according to the inputs descriptor.
  - returns: object consistent with the outputs descriptor or throws an Error on failure.

## Where to put code

- Monorepo layout contains packages and apps. Prefer placing reusable actions in a package under `packages/actions/` so they can be shared by server and clients.
- For a single-server-only small action you may place it in `apps/server/src/actions` but prefer `packages/actions` for reuse.
- Typical structure for a new action package `packages/actions/<your-action>`:
  - `package.json` (name, version, build scripts)
  - `src/index.ts` (exports descriptor and run)
  - `src/types.ts` (input/output TS types)
  - `src/__tests__` (unit tests)
  - `tsup.config.ts` or rely on root build pipeline if already configured

## Implementation checklist

1. Create package folder: `packages/actions/<service>-<action>` (e.g. `packages/actions/github-create-issue`).
2. Add `package.json` with proper name and set workspace path if needed.
3. Implement `src/index.ts`:
   - export metadata (`id`, `name`, `description`, `service`, `inputs`, `outputs`)
   - export `run` function
   - export TypeScript types if using TS
4. Add input validation (zod / ajv / custom) early in `run` to fail fast.
5. Use the server `services` helpers (or client libraries) to perform API calls.
6. Add unit tests mocking external HTTP calls and validating expected outputs.
7. Add build configuration or ensure package builds with monorepo build pipeline.
8. Register the action in the central registry/source-of-truth so the server knows about it (see "Registration" below).

## Registration (how the server discovers actions)

- The server should have a central registry or loader that imports action packages at startup. There are two common approaches:
  - Static import: add the action package to an exports list consumed by the server build.
  - Dynamic discovery: the server scans `packages/actions` workspace and imports packages by convention.
- Inspect `apps/server/src` for the current loader/registry. When adding a new action package ensure it's imported or the discovery mechanism will pick it up.

## Example: minimal TypeScript action (conceptual)

```typescript
export const id = "example-log";
export const name = "Log Message";
export const description = "Logs a message to server logs and returns success.";
export const service = "internal";
export const inputs = [
  { name: "message", type: "string", required: true, description: "Message to log" }
];

export async function run(context, inputs) {
  const { logger } = context;
  logger.info(`Action example-log: ${inputs.message}`);
  return { ok: true };
}
```

## Testing

- Add unit tests under `src/__tests__` using the repo's test runner (Vitest appears used in the server package).
- Mock external calls (HTTP, OAuth tokens) and assert that `run` returns correct shape and side effects.
- Add at least one happy-path test and one failure-path test (invalid inputs, upstream error).

## Linting / Type checking

- Follow repo conventions (ESLint, TypeScript). Run lint and typecheck locally before committing.
- If adding runtime dependencies, add them to the action package `package.json` and update the workspace lockfile.

## Publishing / distribution

- For local development within this monorepo, rely on workspace resolution (pnpm/yarn workspaces). Do not publish to npm unless intended for external reuse.
- Ensure package.json has proper "main" / "exports" and build step if transpilation is needed.

## UI integration (optional)

- If the action should be available in the web or mobile UIs, update the UI registry that lists available actions. Look for files like `apps/web/src` or `apps/mobile/components` where nodes/actions are described.
- Add translations keys for `name` and `description` if the UI supports i18n.

## Security considerations

- Never store plain OAuth tokens in the action package. Retrieve credentials using the server's secure store / AreaService model.
- Use least-privilege scopes when requesting service OAuth consent.

## Troubleshooting

- If the server doesn't list your action after adding it:
  - confirm the package builds and exports the expected symbol names
  - ensure the server's loader imports the package (check the importer or discovery pattern)
  - check server logs during startup for loader errors

## Appendix: quick checklist

- [ ] Implemented `id`, `name`, `description`, `service`, `inputs`, `run`
- [ ] Added TypeScript types and tests
- [ ] Added input validation and error handling
- [ ] Registered package in loader or added to server imports
- [ ] Linted and type-checked successfully
- [ ] Added UI registration (if required)

---

# TODO: refacto this file to have a true documentation