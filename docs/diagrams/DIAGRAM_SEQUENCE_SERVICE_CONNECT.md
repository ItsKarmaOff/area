# Sequence Diagram: Service Connect Flow

```mermaid
sequenceDiagram
    participant User
    participant Client
    participant AuthCtrl
    participant OAuth
    participant UserDB
    participant AreaServiceDB

    User->>Client: Click "Connect service"
    Client->>AuthCtrl: Start OAuth flow
    AuthCtrl->>OAuth: Redirect user to provider
    OAuth->>User: Authorize & consent
    OAuth->>AuthCtrl: Callback with code
    AuthCtrl->>OAuth: Exchange code for tokens
    OAuth-->>AuthCtrl: accessToken, refreshToken, profile
    AuthCtrl->>UserDB: find user
    UserDB-->>AuthCtrl: user
    AuthCtrl->>AreaServiceDB: upsert AreaService (userId, type, tokens)
    AreaServiceDB-->>AuthCtrl: saved
    AuthCtrl-->>Client: success
    Client-->>User: show connected service
```

