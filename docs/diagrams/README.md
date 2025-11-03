# Diagrams

This folder contains diagrams (PlantUML and Mermaid) describing the core components of the `server` API and their interactions.

**Provided files:**
- `DIAGRAM_CLASS_CORE.puml` — PlantUML class diagram
- `DIAGRAM_CLASS_CORE.md` — Mermaid class diagram (for GitHub/GitLab integration)
- `DIAGRAM_SEQUENCE_FLOW_EXECUTION.puml` — PlantUML sequence diagram showing execution of a flow triggered by a trigger (e.g., GitLab webhook)
- `DIAGRAM_SEQUENCE_FLOW_EXECUTION.md` — equivalent Mermaid sequence diagram
- `DIAGRAM_SEQUENCE_SERVICE_CONNECT.puml` — PlantUML sequence diagram showing a service OAuth connection (e.g., GitHub/Google) and saving of `AreaService`
- `DIAGRAM_SEQUENCE_SERVICE_CONNECT.md` — equivalent Mermaid sequence diagram

**How to render them:**
- PlantUML: install PlantUML + Graphviz then run `plantuml <file>.puml`
- Mermaid: use the VS Code extension "Markdown Preview Mermaid Support" or the site https://mermaid.live/

**Assumptions:**
- The main entities come from the Mongoose schemas in `apps/server/src/schemas` (User, AreaService, Flow, Trigger/Node).
- The chosen interactions (flow execution and OAuth connection) cover the primary requested system behaviors.

If you want other diagrams (e.g., Docker architecture, node state diagrams, or sequences for polling services), they can be added.
