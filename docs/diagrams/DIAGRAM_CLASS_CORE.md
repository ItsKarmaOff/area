# Class Diagram: Core Data Models

```mermaid
classDiagram
    class User {
      +ObjectId _id
      +string name
      +string email
      +string password?
      +UserRole role
      +AreaService[] services
    }

    class AreaService {
      +ObjectId _id
      +ObjectId userId
      +ServiceType type
      +string accessToken?
      +string refreshToken?
      +Map extra
    }

    class Flow {
      +ObjectId _id
      +string name
      +string email
      +bool isActive
      +FlowNode[] nodes
      +Edge[] edges
    }

    class FlowNode {
      +ObjectId _id
      +FlowType type
      +string label
      +ObjectId nodeId
      +Object position
      +Object lastExecutionError?
    }

    class Edge {
      +ObjectId _id
      +string source
      +string target
    }

    class TriggerModel {
      <<abstract>>
      +ObjectId _id
      +ObjectId flowId
      +string email
    }

    class GithubPush {
        +string repository?
    }
    class CronTrigger {
        +Object cronConfig
    }

    User "1" -- "*" AreaService : owns
    User "1" -- "*" Flow : creates
    Flow "1" -- "*" FlowNode : contains
    Flow "1" -- "*" Edge : contains
    FlowNode "1" --> "1" TriggerModel : nodeId -> specialized doc
    TriggerModel <|-- GithubPush
    TriggerModel <|-- CronTrigger
```

