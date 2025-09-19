import { NoNodes } from "@/components/NoNodes";
import { SideBar } from "@/components/SideBar";
import { ScheduleNode } from "@/components/workflow/Schedule";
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

const initialNodes: any[] = [
  {
    id: "n1",
    position: { x: 0, y: 0 },
    data: { label: "" },
    type: "schedule",
  },
];
const initialEdges = [{ id: "n1-n2", source: "n1", target: "n2" }];

const nodeTypes = {
  schedule: ScheduleNode,
};

function Workflow() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  const onNodesChange = useCallback(
    (changes) =>
      setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) =>
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    []
  );
  const onConnect = useCallback(
    (params) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    []
  );

  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleNewNodes(id: string) {
    const newNodeId = `node-${Date.now()}`;

    setNodes((prev) => {
      return [
        ...prev,
        {
          id: newNodeId,
          position: { x: prev.length * 100, y: 0 },
          data: { label: id },
          type: "schedule",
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

      <div className="absolute inset-0 z-10 flex justify-end mt-12 mr-12 pointer-events-none">
        <div
          className="flex flex-col items-center z-10 pointer-events-auto"
          onClick={() => setIsSideBarOpen(!isSideBarOpen)}
        >
          <div className="flex w-[45px] h-[45px] justify-center items-center cursor-pointer border-1 border-black">
            <Plus />
          </div>
        </div>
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
