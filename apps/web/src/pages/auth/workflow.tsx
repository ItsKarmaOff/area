import { NoNodes } from "@/components/NoNodes";
import { SideBar } from "@/components/SideBar";
import {
  ReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Controls,
  Background,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Plus } from "lucide-react";
import { useState, useEffect, useCallback } from "react";

const initialNodes: any[] = [];
const initialEdges = [{ id: "n1-n2", source: "n1", target: "n2" }];

const nodeTypes = {
  noServices: NoNodes,
};

function Workflow() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  const onNodesChange = useCallback(
    (changes) =>
      setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    [initialNodes]
  );
  const onEdgesChange = useCallback(
    (changes) =>
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    [initialNodes]
  );
  const onConnect = useCallback(
    (params) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    [initialNodes]
  );

  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // const initialEdges = [{ id: "n1-n2", source: "n1", target: "n2" }];

  function handleNewNodes(id: string) {
    const newNodeId = `node-${Date.now()}`;

    setNodes((prev) => {
      return [
        ...prev,
        {
          id: newNodeId,
          position: { x: prev.length * 200, y: 0 },
          data: { label: id },
          type: "default",
        },
      ];
    });
    setIsSideBarOpen(false);
  }

  console.log("nodes: ", nodes);

  return (
    <div className="w-screen h-screen relative">
      <div className="absolute inset-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          onConnect={onConnect}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>

      {nodes.length == 0 && (
        <NoNodes
          isSideBarOpen={isSideBarOpen}
          setIsSideBarOpen={setIsSideBarOpen}
        />
      )}

      <SideBar
        isOpen={isSideBarOpen}
        onClose={() => setIsSideBarOpen(false)}
        handleNewNodes={handleNewNodes}
      />
    </div>
  );
}

export default Workflow;
