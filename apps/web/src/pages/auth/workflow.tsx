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
  getIncomers,
  getOutgoers,
  getConnectedEdges,
  useNodesState,
  useEdgesState,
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
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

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

  const onNodesDelete = useCallback(
    (deleted) => {
      let remainingNodes = [...nodes];
      setEdges(
        deleted.reduce((acc, node) => {
          const incomers = getIncomers(node, remainingNodes, acc);
          const outgoers = getOutgoers(node, remainingNodes, acc);
          const connectedEdges = getConnectedEdges([node], acc);

          const remainingEdges = acc.filter(
            (edge) => !connectedEdges.includes(edge)
          );

          const createdEdges = incomers.flatMap(({ id: source }) =>
            outgoers.map(({ id: target }) => ({
              id: `${source}->${target}`,
              source,
              target,
            }))
          );

          remainingNodes = remainingNodes.filter((rn) => rn.id !== node.id);

          return [...remainingEdges, ...createdEdges];
        }, edges)
      );
    },
    [nodes, edges]
  );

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
          onNodesDelete={onNodesDelete}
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
