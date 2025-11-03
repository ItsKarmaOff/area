# Diagrams

This folder contains diagrams (PlantUML and Mermaid) describing the core components of the `server` API and their interactions.

**Provided files:**
- `class_core.puml` — PlantUML class diagram
- `class_core.md` — Mermaid class diagram (for GitHub/GitLab integration)
- `sequence_flow_execution.puml` — PlantUML sequence diagram showing execution of a flow triggered by a trigger (e.g., GitHub webhook)
- `sequence_flow_execution.md` — equivalent Mermaid sequence diagram
- `sequence_service_connect.puml` — PlantUML sequence diagram showing a service OAuth connection (e.g., GitHub/Google) and saving of `AreaService`
- `sequence_service_connect.md` — equivalent Mermaid sequence diagram

**How to render them:**
- PlantUML: install PlantUML + Graphviz then run `plantuml <file>.puml`
- Mermaid: use the VS Code extension "Markdown Preview Mermaid Support" or the site https://mermaid.live/

**Assumptions:**
- The main entities come from the Mongoose schemas in `apps/server/src/schemas` (User, AreaService, Flow, Trigger/Node).
- The chosen interactions (flow execution and OAuth connection) cover the primary requested system behaviors.

If you want other diagrams (e.g., Docker architecture, node state diagrams, or sequences for polling services), they can be added.
