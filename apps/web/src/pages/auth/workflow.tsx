import { NoNodes } from "@/components/NoNodes";
import { SideBar } from "@/components/SideBar";
import { ScheduleNode } from "@/components/workflow/Schedule";
import {
  createNewFlow,
  deleteFlow,
  getFlows,
  updateFlowPosition,
  upsertFlowEdge,
} from "@/services/flows/flows";
import { IEdge, IFlow, IFlowPosition } from "@repo/types";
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
  OnEdgesChange,
  OnNodesChange,
  applyEdgeChanges,
  applyNodeChanges,
  getNodesBounds,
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
  edges: IEdge[];
};

const initialNodes: FlowNode[] = [];
const initialEdges: FlowEdge[] = [];

const nodeTypes: NodeTypes = {
  schedule: ScheduleNode,
};

function Workflow() {
  const [nodes, setNodes] = useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const queryClient = useQueryClient();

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
        id: e._id as any,
        source: e.source,
        target: e.target,
      }))
    );
    setNodes(mappedNodes);
    setEdges(mappedEdges);
  }, [flows, setNodes, setEdges]);

  const mutationNewFlow = useMutation({
    mutationKey: ["addNode"],
    mutationFn: (payload: NewFlowPayload) => createNewFlow(payload as any),
    onSuccess: async () => {
      toast.success("Node created");
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
    },
    onError: (err: unknown) => {
      toast.error("Create failed");
      console.error(err);
    },
  });

  const mutationUpsertEdge = useMutation({
    mutationKey: ["upsertEdge"],
    mutationFn: (args: { sourceFlowId: string; edge: IEdge }) =>
      upsertFlowEdge(args.sourceFlowId, args.edge),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
    },
    onError: (err: unknown) => {
      toast.error("Edge update failed");
      console.error(err);
    },
  });

  const mutationUpdateFlowPosition = useMutation({
    mutationKey: ["updateFlowPosition"],
    mutationFn: (args: { sourceFlowId: string; position: IFlowPosition }) =>
      updateFlowPosition(args.sourceFlowId, args.position),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
    },
    onError: (err: unknown) => {
      toast.error("Edge update failed");
      console.error(err);
    },
  });

  const mutationDeleteFlow = useMutation({
    mutationKey: ["deleteNode"],
    mutationFn: (id: string) => deleteFlow(id),
    onSuccess: async () => {
      toast.success("Node deleted");
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
    },
    onError: (err: unknown) => {
      toast.error("Delete failed");
      console.error(err);
    },
  });

  const onNodesDelete = useCallback(
    (deleted: FlowNode[]) => {
      const first = deleted[0];
      if (first) mutationDeleteFlow.mutate(first.id);
    },
    [mutationDeleteFlow]
  );

  const onNodesChange = useCallback((changes: any[]) => {
    setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot));
  }, []);

  const onNodeDragStop = useCallback(
    (_event: any, node: FlowNode) => {
      console.log("Node drag stopped:", node);
      mutationUpdateFlowPosition.mutate({
        sourceFlowId: node.id,
        position: node.position,
      });
    },
    [mutationUpdateFlowPosition]
  );
  const onEdgesChange = useCallback((changes: any) => {
    console.log("Edgechanges: ", changes);
    setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot));
  }, []);

  const onConnect = useCallback(
    (params: Connection) => {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `e-${Date.now()}`;
      setEdges((eds) => addEdge({ id, ...params }, eds));
      if (params.source) {
        mutationUpsertEdge.mutate({
          sourceFlowId: String(params.source),
          edge: {
            _id: id as any,
            source: String(params.source),
            target: String(params.target),
          },
        });
      }
    },
    [setEdges, mutationUpsertEdge]
  );

  function handleNewNodes(id: string) {
    let lastPosition;
    console.log("flows: ", flows);
    if (flows && flows.length > 0)
      lastPosition = flows[flows.length - 1].position;
    const payload: NewFlowPayload = {
      type: "schedule",
      position: {
        ...(lastPosition
          ? { x: lastPosition.x + 100, y: lastPosition.y }
          : { x: 0, y: 0 }),
      },
      data: { label: id },
      edges: [],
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
          onNodeDragStop={onNodeDragStop}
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
