import { NoNodes } from "@/components/NoNodes";
import { SideBar } from "@/components/SideBar";
import { ScheduleNode } from "@/components/workflow/Schedule";
import { createNewFlow, deleteFlow, getFlows } from "@/services/flows/flows";
import { IFlow } from "@repo/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ReactFlow,
  addEdge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Connection,
  Node,
  Edge,
  NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Plus } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";

type FlowNodeData = { label: string };

type FlowNode = Node<FlowNodeData>;
type FlowEdge = Edge;

type NewFlowPayload = {
  type: "schedule";
  position: { x: number; y: number };
  data: FlowNodeData;
  edges: { id: string; source: string; target: string }[];
};

type DeleteFlowVariables = string;

const initialNodes: FlowNode[] = [];
const initialEdges: FlowEdge[] = [];

const nodeTypes: NodeTypes = {
  schedule: ScheduleNode,
};

function Workflow() {
  const [nodes, setNodes, onNodesChange] =
    useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  const queryClient = useQueryClient();

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => {
        console.log("eds :", eds);
        return addEdge(params, eds);
      });
    },
    [setEdges]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { data: flows } = useQuery<IFlow[]>({
    queryKey: ["flows"],
    queryFn: getFlows,
  });

  useEffect(() => {
    if (!flows) return;

    const mappedNodes: FlowNode[] = flows.map((flow) => ({
      id: String(flow._id),
      position: flow.position,
      data: { label: flow.data.label },
      type: flow.type,
    }));

    const mappedEdges: FlowEdge[] = flows.flatMap((flow) =>
      flow.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
      }))
    );

    setNodes(mappedNodes);
    setEdges(mappedEdges);
  }, [flows, setNodes]);

  const mutationNewFlow = useMutation({
    mutationKey: ["addNode"],
    mutationFn: (payload: NewFlowPayload) => createNewFlow(payload),
    onSuccess: async () => {
      toast.success("New node created!");
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
    },
    onError: (err: unknown) => {
      toast.error("Failed to create node");
      console.error(err);
    },
  });

  const mutationDeleteFlow = useMutation({
    mutationKey: ["deleteNode"],
    mutationFn: (id: DeleteFlowVariables) => deleteFlow(id),
    onSuccess: async () => {
      toast.success("Node deleted!");
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
    },
    onError: (err: unknown) => {
      toast.error("Failed to delete node");
      console.error(err);
    },
  });

  const onNodesDelete = useCallback(
    (deleted: FlowNode[]) => {
      const first = deleted[0];
      if (first) {
        mutationDeleteFlow.mutate(first.id);
      }
    },
    [mutationDeleteFlow]
  );

  function handleNewNodes(id: string) {
    const payload: NewFlowPayload = {
      type: "schedule",
      position: { x: 300, y: 0 },
      data: { label: id },
      edges: initialEdges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
      })),
    };

    mutationNewFlow.mutate(payload);
    setIsSideBarOpen(false);
  }

  return (
    <div className="w-screen h-screen relative">
      <div className="absolute inset-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodesDelete={onNodesDelete}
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
          onClick={() => setIsSideBarOpen((v) => !v)}
        >
          <div className="flex w-[45px] h-[45px] justify-center items-center cursor-pointer border border-black">
            <Plus />
          </div>
        </div>
      </div>

      {nodes.length === 0 && (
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
