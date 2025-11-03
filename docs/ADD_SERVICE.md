# How to add a new third‑party service

This document explains step-by-step how to add a new service (OAuth-style or API-backed) to the AREA project.  
It collects the important code locations, configuration, and a working example for GitLab so contributors can add other providers following the same pattern.  



## Goals / contract

- Input: A new service provider (OAuth2 or API) to support for user connections.
- Outputs: service enum entry, environment variables, server controller handlers (consent + callback), token storage/update, mobile/web UI logo wiring, and tests or manual test instructions.



## Key places to modify

1. Types
   - 2dd a new `ServiceType` enum value (e.g. `myservice = 'myservice'`) in `packages/types/src/schemas/AreaServices.ts`.

2. Server
   - Environment variables: add client id / secret to `apps/server/.env.example`.
   - Type declarations: update `apps/server/src/types/env.d.ts` to include the new env vars.
   - Controllers: add consent (authorization URL) and callback/token-exchange handlers in `apps/server/src/controllers/areaServices.controllers.ts`. Also implement token refresh logic if provider supports refresh tokens and map the provider in `thirdServiceUrl`, `thirdServicesCallback`, and `updateServiceToken` branches.
   - Utilities: reuse the existing helpers for JWT `state` generation and verification, `getUserInformation` API helper, and `srvc` service layer functions (`createService`, `updateServiceById`) used elsewhere.
   - Unit tests: add unit tests in `apps/server/src/tests` for the new OAuth flow and token refresh logic.

3. Mobile / Web UI
   - Add the provider logo under `apps/mobile/assets` (and `apps/web/src/assets`) and register it in the `ServiceLogo` map in `apps/mobile/components/dashboard.tsx`.
   - Ensure the `ServiceType` enum used in mobile matches the shared package's enum (already duplicated in `apps/mobile/types/schemas/AreaServices.ts` in this repo - update both where appropriate).

4. Documentation & examples
   - Update the swagger docs with the new service endpoints.
   - Update the global environment variable example files.



## Notes and assumptions

- The project expects OAuth flows to use a short-lived signed JWT as the `state` value with payload { userId, type } and a server-side JWT_SECRET. That JWT is verified in the callback to identify user and connection type (web/mobile).
- The server exposes a URL at `${process.env.SERVER_PUBLIC_URL}/services/<provider>/callback` for provider redirect URIs. Update docs / provider app registration to use that callback.
- The service storage is performed via `srvc.createService` and `srvc.updateServiceById`. Make sure the service layer supports the needed fields (accessToken, refreshToken, expiresIn).



## GitLab example (full flow)

This example shows the main code snippets used to add GitLab support. Use the same pattern for other OAuth providers.


1) Types / Enum

Add `gitlab` to `packages/types/src/schemas/AreaServices.ts`:

```ts
export enum ServiceType {
  area = 'area',
  google = 'google',
  x = 'x',
  discord = 'discord',
  slack = 'slack',
  linkedin = 'linkedin',
  github = 'github',
  gitlab = 'gitlab',
  spotify = 'spotify',
}
```

(Also ensure the mobile copy `apps/mobile/types/schemas/AreaServices.ts` is updated.)


2) Env vars

Add these to `apps/server/.env.example` and to your deployed environment variables:

```
## GitLab
VITE_GITLAB_CLIENT_ID=
VITE_GITLAB_CLIENT_SECRET=
```

And declare them in `apps/server/src/types/env.d.ts`:

```ts
// GitLab
VITE_GITLAB_CLIENT_ID: string;
VITE_GITLAB_CLIENT_SECRET: string;
```


3) Consent endpoint (authorization URL)

Create a handler that builds the authorization URL and returns it to the client. This example signs a short-lived JWT as `state`.

```ts
async function consentToGitLab(req: AuthenticatedRequest, res: Response) {
  try {
    const user: IUser = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/gitlab/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const params = new URLSearchParams({
      client_id: process.env.VITE_GITLAB_CLIENT_ID!,
      redirect_uri: redirect_uri,
      response_type: "code",
      scope: "api read_user profile email",
      state,
      client_secret: process.env.VITE_GITLAB_CLIENT_SECRET!,
      grant_type: "authorization_code",
    });

    const url = `https://gitlab.com/oauth/authorize?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToGitLab:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate GitLab consent URL"));
  }
}
```

Notes:
- The `type` in the state payload indicates where the request came from (e.g. "mobile" or "web") so the callback can redirect appropriately.
- Make sure `JWT_SECRET` and `VITE_GITLAB_CLIENT_*` env vars are present in the runtime environment.


4) Callback / token exchange

Handle the provider redirect. Verify the `state` JWT and exchange the authorization code for tokens. Example:

```ts
async function linkGitLabService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json(errorF("Invalid state"));
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_GITLAB_CLIENT_ID!,
    client_secret: process.env.VITE_GITLAB_CLIENT_SECRET!,
    grant_type: "authorization_code",
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/gitlab/callback`,
    state,
  });
  const response = await fetch(`https://gitlab.com/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const tokens: ITokenResponse = await response.json();

  if ("error" in tokens) {
    console.error("GitLab token error:", tokens);
    return res.status(400).json(errorF(tokens.error_description));
  }

  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.gitlab,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: new Date(Date.now() + tokens.expires_in! * 1000),
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=gitlab");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("GitLab OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}
```

Be careful to store `expiresIn` with the correct unit: `tokens.expires_in` is usually in seconds, so multiply by 1000 for milliseconds.


5) Get user info helper

To fetch the provider user info (useful in onboarding or to show connected username):

```ts
const getGitLabUser = (accessToken: string) =>
  getUserInformation("https://gitlab.com/api/v4/user", accessToken);
```


6) Refresh token handling

If the provider issues refresh tokens, implement a refresh routine that exchanges `refresh_token` for a new `access_token` and updates the stored service. Example:

```ts
export async function updateGitLabServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.gitlab) {
    throw new Error("Service is not GitLab");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available for GitLab");
  }

  const clientId = process.env.VITE_GITLAB_CLIENT_ID!;
  const clientSecret = process.env.VITE_GITLAB_CLIENT_SECRET!;

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: service.refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const response = await fetch("https://gitlab.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("GitLab token refresh failed:", errorData);
    throw new Error(`Failed to refresh GitLab token: ${response.statusText}`);
  }

  const data = await response.json();
  console.log("New GitLab token:", data);
  const { access_token, refresh_token, expires_in } = data;
  await srvc.updateServiceById(service._id.toString(), {
    accessToken: access_token,
    refreshToken: refresh_token ?? service.refreshToken,
    expiresIn: new Date(Date.now() + expires_in * 1000),
  });

  return getGitLabUser(access_token);
}
```


7) Mapping and routing

In the existing server controller routing functions, add branches for the provider:

```ts
// when building the consent URL
} else if (provider == "gitlab") {
  return consentToGitLab(req, res);
}

// in the callback router
} else if (provider == "gitlab") {
  return linkGitLabService(req, res);
}

// in the token-refresh dispatcher
[ServiceType.gitlab]: updateGitLabServiceToken,
```


8) Mobile/UI wiring

- Add the provider logo asset and import it where `ServiceLogo` is declared (example: `apps/mobile/components/dashboard.tsx`).
- Register the provider component in the `ServiceLogo` map:

```ts
export const ServiceLogo: Record<ServiceType, React.ComponentType<any>> = {
  area: Area,
  google: Google,
  x: X,
  discord: Discord,
  slack: Slack,
  linkedin: Linkedin,
  github: Github,
  gitlab: Gitlab,
  spotify: Spotify,
};
```



## Testing and QA

- Unit tests: add tests to `apps/server/src/tests` for the OAuth token exchange logic and for `update<Service>Token`. The repo uses Vitest, follow existing test patterns.
- Manual test (happy path):
  1. Add env vars locally to `apps/server/.env` or export them.
  2. Register an OAuth app on the provider side and set redirect URI to `${SERVER_PUBLIC_URL}/services/<provider>/callback`.
  3. Start the server and client (mobile/web), request consent, complete provider auth, and verify the user gets redirected and the service record is created.
  4. Check that `accessToken`, `refreshToken` (if any), and `expiresIn` are stored.

- Edge cases to test:
  - Missing or invalid env vars.
  - Invalid `state` (tampered or expired JWT).
  - Provider returns error in token response.
  - Provider returns no refresh token.



## Checklist for adding a provider

- [ ] Add enum entry to `packages/types/src/schemas/AreaServices.ts` (and mobile copy if present).
- [ ] Add env vars to `apps/server/.env.example` and to deployed environment.
- [ ] Add env types to `apps/server/src/types/env.d.ts`.
- [ ] Implement `consentTo<Provider>` (build auth URL) and register it in consent routing.
- [ ] Implement `<provider>ServiceCallback` (verify state, exchange code, create service) and register it in callback routing.
- [ ] Implement `update<Provider>ServiceToken` (refresh token flow) and register it in the token refresh dispatcher if applicable.
- [ ] Add provider logo to mobile/web assets and register in `ServiceLogo`.
- [ ] Add server-side tests and run them.
- [ ] Add documentation and update this file if provider has special requirements.



## Troubleshooting

- "Invalid state": verify `JWT_SECRET` is identical across runs and that the signed `state` hasn't expired.
- "Missing client id/secret": confirm env vars are loaded into the runtime the server uses (real deployments often need secrets configured in the host or container).
- Token exchange errors: log the full provider response (without logging secrets) to see the provider error_description.



## Next steps and optional improvements

- Centralize provider-specific config into a small adapter object per provider to avoid duplicating code (authorization URL base, token URL, scopes, user info URL, param mappings).
- Add an admin UI to register provider credentials via the dashboard instead of env vars.
- Add end-to-end test harness that simulates an OAuth provider for automated tests.

If you want, I can also:
- Generate a provider adapter template file you can copy for new services.
- Add an example unit test for GitLab token exchange in `apps/server/src/tests`.
