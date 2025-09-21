import { NoNodes } from "@/components/NoNodes";
import { SideBar } from "@/components/SideBar";
import { ScheduleNode } from "@/components/workflow/Schedule";
import { AuthContext } from "@/context/auth/auth";
import { createNewFlow, getFlows } from "@/services/flows/flows";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ReactFlow,
  addEdge,
  Controls,
  Background,
  getIncomers,
  getOutgoers,
  getConnectedEdges,
  useNodesState,
  useEdgesState,
  Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Plus } from "lucide-react";
import { useState, useEffect, useCallback, useContext } from "react";
import toast from "react-hot-toast";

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
  const auth = useContext(AuthContext);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    []
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onNodesDelete = useCallback(
    (deleted: any[]) => {
      let remainingNodes = [...nodes];
      setEdges(
        deleted.reduce((acc: any[], node: any) => {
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

  const flows = useQuery({
    queryKey: ["flows"],
    queryFn: async () => {
      if (!auth) return;
      return await getFlows(auth.token);
    },
  });

  console.log("flows: ", flows);

  const mutation = useMutation({
    mutationKey: ["addNode"],
    mutationFn: createNewFlow,
    onSuccess: async () => {
      toast.success("New node created!");
    },
  });

  function handleNewNodes(id: string) {
    const newNodeId = `node-${Date.now()}`;

    setNodes((prev) => {
      const newNode = {
        data: { label: id },
        position: { x: prev.length * 100, y: 0 },
        type: "schedule",
        edges: initialEdges,
      };
      console.log("newNode: ", newNode);
      mutation.mutate(newNode);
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
