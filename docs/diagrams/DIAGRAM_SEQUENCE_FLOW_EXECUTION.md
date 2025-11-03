# Sequence Diagram: Flow Execution from GitLab Webhook

```mermaid
sequenceDiagram
    participant GitLab
    participant Server
    participant TriggerCtrl
    participant TriggerModel
    participant FlowEngine
    participant FlowDB
    participant NodeModel
    participant ExternalAPI

    GitLab->>Server: POST /services/gitlab_api/webhook
    Server->>TriggerCtrl: handle webhook
    TriggerCtrl->>TriggerModel: create GitlabPush doc
    TriggerModel-->>Server: saved id
    Server->>FlowEngine: executeFlowFromTrigger('newGitlabPush', nodeInfo, vars)
    FlowEngine->>FlowDB: find flows with matching trigger nodes
    FlowDB-->>FlowEngine: flows[]
    FlowEngine->>NodeModel: findById(node.nodeId)
    NodeModel-->>FlowEngine: node configuration
    FlowEngine->>FlowEngine: nodesMatch & BFS over edges
    FlowEngine->>ExternalAPI: call reaction API (e.g., GitLab create issue) using AreaService token
    ExternalAPI-->>FlowEngine: success / error
    alt success
        FlowEngine->>FlowDB: clearNodeError
    else failure
        FlowEngine->>FlowDB: recordNodeError
        FlowEngine->>FlowDB: mark descendants skipped
    end
    FlowEngine-->>Server: execution completed
    Server-->>GitLab: 200 OK
```

