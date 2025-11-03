# How to add a Reaction

This document explains how to create and register a new Reaction for Area. Reactions are the counterpart to Actions: they describe operations that run when a Flow node of type Reaction is executed.

## Goal / scope
- A Reaction performs a side-effect (e.g., send an email, create a ticket) based on Flow outputs or triggers.
- Reactions are paired with a Service integration (for example: Slack reaction, Gmail reaction).

## Contract (shape & runtime)
- Each Reaction package must export a descriptor and an execution function.
- Minimal properties every Reaction should provide:
  - `id`: unique string identifier for the reaction (kebab-case, e.g. "slack-send-message").
  - `name`: human-friendly name.
  - `description`: short explanation of what the reaction does.
  - `service`: string id of the service this reaction belongs to (e.g. "slack").
  - `inputs`: array of input descriptors (name, type, required, description, default). Typical inputs include channel, message, metadata.
  - `run(context, inputs)`: async function performing the reaction.

## Run signature
- `async function run(context, inputs)`
  - `context`: runtime context provided by the server. Typical fields:
    - `userId` or actor info (to access stored credentials)
    - `logger`
    - `services`: helper client providers (for network, DB access, etc.)
    - `flowId`, `nodeId` (optional metadata)
  - `inputs`: object with validated inputs.
  - return: optionally returns metadata about the action (e.g., message id) or throws an Error on failure.

## Where to put code
- Prefer `packages/actions` for reusable node implementations. Reactions may live in the same monorepo location as Actions. Example folder: `packages/actions/slack-send-message`.
- Alternatively, for server-only Reactions, use `apps/server/src/reactions`.

## Implementation checklist
1. Create package folder: `packages/actions/<service>-<reaction>` (e.g. `packages/actions/slack-send-message`).
2. Add `package.json` with proper name and workspace settings.
3. Implement `src/index.ts`:
   - export metadata (`id`, `name`, `description`, `service`, `inputs`)
   - export `run` function
4. Validate inputs early (zod / ajv / custom) to avoid runtime surprises.
5. Use server-provided `services` or SDKs to perform authenticated calls.
6. Handle idempotency where possible (Flows may be retried).
7. Add unit tests and integration tests mocking external APIs.
8. Ensure build and registration steps are done so the server discovers the reaction.

## Idempotency and retries
- Reactions often have side effects. To avoid duplicate external operations during retries:
  - design idempotent operations when possible (e.g., create-if-not-exist or detect duplicates via metadata).
  - use `flowId` and `nodeId` as a unique context to deduplicate requests when supported by the external API.

## Example: minimal TypeScript reaction (conceptual)

```typescript
export const id = "slack-send-message";
export const name = "Slack: Send message";
export const description = "Send a message to a Slack channel.";
export const service = "slack";
export const inputs = [
  { name: "channel", type: "string", required: true, description: "Slack channel ID" },
  { name: "message", type: "string", required: true, description: "Message text" }
];

export async function run(context, inputs) {
  const { services, logger, userId } = context;
  const slack = services.getSlackClientForUser(userId);
  const res = await slack.postMessage({ channel: inputs.channel, text: inputs.message });
  logger.info(`Slack message sent: ${res.ts}`);
  return { messageId: res.ts };
}
```

## Testing
- Unit test `run` function and mock the `services` SDK to avoid real network calls.
- Add tests for retry behavior and idempotency logic.
- For critical integrations, add an integration test environment with sandbox credentials.

## Registration
- Ensure the reaction package is imported or discovered by the server's node registry/loader.
- Update any central metadata lists that the UI consumes so the reaction appears in the node palette.

## UI considerations
- Add UI metadata where needed so the reaction is selectable in Flow editors (web/mobile).
- Provide clear `inputs` schema so the UI can render form fields and validations.
- Add translations for `name` and `description`.

## Security & privacy
- Use stored credentials via the server's secure store (AreaService). Do not hardcode secrets.
- When sending user data to third-party services, ensure compliance with privacy rules and minimize PII.

## Troubleshooting
- If the reaction fails silently, check server logs and validate the `services` helper initialization for the user.
- If duplicated external calls occur on retry, add idempotency keys or check response uniqueness.

## Appendix: quick checklist
- [ ] Implemented `id`, `name`, `description`, `service`, `inputs`, `run`
- [ ] Validated inputs and implemented idempotency where appropriate
- [ ] Added TypeScript types and tests
- [ ] Registered package in loader or added to server imports
- [ ] Linted and type-checked successfully
- [ ] Updated UI registry and translations (if required)

---

# TODO: refacto this file to have a true documentation