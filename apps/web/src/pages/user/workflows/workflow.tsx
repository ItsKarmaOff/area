import { NoNodes } from "@/components/NoNodes";
import { SideBar } from "@/components/workflow/SideBar";
import { Switch } from "@/components/ui/switch";
import { ScheduleNode } from "@/components/workflow/Schedule";
import { SendEmail } from "@/components/workflow/SendMail";
import { ErrorPanel } from "@/components/workflow/ErrorPanel";
import {
  createNewNode,
  deleteEdge,
  deleteNode,
  getFlow,
  updateFlowPosition,
  upsertFlowEdge,
  toggleFlowActive,
} from "@/services/flows/flows";
import { IEdge, IFlow, INodePosition, INodes } from "@repo/types";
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
  applyEdgeChanges,
  applyNodeChanges,
  NodeChange,
  EdgeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Plus } from "lucide-react";
import { useState, useEffect, useCallback, MouseEvent } from "react";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import NewOutlookMailReceived from "@/components/workflow/NewOutlookMailReceived";
import NewDiscordMessage from "@/components/workflow/NewDiscordMessage";
import { SendDiscordMessage } from "@/components/workflow/SendDiscordMessage";
import NewGithubPush from "@/components/workflow/NewGithubPush";
import CreateGithubFork from "@/components/workflow/CreateGithubFork";
import CreateGithubIssue from "@/components/workflow/CreateGithubIssue";
import RunGithubWorkflow from "@/components/workflow/RunGithubWorkflow";
import GitlabAction from "@/components/workflow/GitlabAction";
import createGitlabIssue from "@/components/workflow/CreateGitlabIssue";
import { Types } from "mongoose";

type FlowNodeData = {
  label: string;
  nodeId?: string;
  lastExecutionError?: import("@repo/types").INodeExecutionError | null;
  onErrorClick?: (nodeId: string) => void;
};
type FlowNode = Node<FlowNodeData>;
type FlowEdge = Edge;

const initialNodes: FlowNode[] = [];
const initialEdges: FlowEdge[] = [];

const nodeTypes: NodeTypes = {
  triggerSchedule: ScheduleNode,
  sendGoogle: SendEmail,
  newOutlookMail: NewOutlookMailReceived,
  newDiscordMessage: NewDiscordMessage,
  sendDiscordMessage: SendDiscordMessage,
  newGithubPush: NewGithubPush,
  createGithubFork: CreateGithubFork,
  createGithubIssue: CreateGithubIssue,
  runGithubWorkflow: RunGithubWorkflow,
  newGitlabPush: GitlabAction,
  newGitlabIssue: GitlabAction,
  createGitlabIssue: createGitlabIssue,
};

function Workflow() {
  const [nodes, setNodes] = useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const [highlightedErrorNodeId, setHighlightedErrorNodeId] = useState<
    string | null
  >(null);
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const flowId = searchParams.get("id");

  // Function to handle error badge click - highlights the error in the panel
  const handleErrorClick = useCallback((nodeId: string) => {
    setHighlightedErrorNodeId(nodeId);
    // Clear highlighted state after 3 seconds
    setTimeout(() => {
      setHighlightedErrorNodeId(null);
    }, 3000);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { data: flow, dataUpdatedAt, isFetching, isRefetching } = useQuery<IFlow>({
    queryKey: ["flows", flowId],
    queryFn: async () => {
      console.log("🌐 [Workflow] Flow query fetching from server");
      return await getFlow(flowId ?? "");
    },
    enabled: !!flowId,
  });

  // Log when query state changes
  useEffect(() => {
    console.log("🔄 [Workflow] Flow query state changed", {
      flowId,
      hasData: !!flow,
      isFetching,
      isRefetching,
      dataUpdatedAt
    });
  }, [flowId, flow, isFetching, isRefetching, dataUpdatedAt]);

  useEffect(() => {
    if (!flow) return;

    console.log("🎨 [Workflow] Flow data received, mapping to React Flow nodes", {
      flowId,
      dataUpdatedAt,
      nodeCount: flow.nodes.length,
      flowNodes: flow.nodes.map(n => ({
        _id: n._id?.toString(),
        nodeId: n.nodeId?.toString(),
        type: n.type,
        hasError: !!n.lastExecutionError,
        errorRetryCount: n.lastExecutionError?.retryCount,
        errorMessage: n.lastExecutionError?.message
      }))
    });

    const mappedNodes: FlowNode[] = flow.nodes.map((node) => {
      console.log("🔄 [Workflow] Mapping node to React Flow", {
        _id: node._id?.toString(),
        nodeId: node.nodeId?.toString(),
        type: node.type,
        hasError: !!node.lastExecutionError,
        errorRetryCount: node.lastExecutionError?.retryCount
      });

      return {
        id: String(node._id),
        type: node.type,
        data: {
          label: node.label,
          nodeId: String(node.nodeId),
          lastExecutionError: node.lastExecutionError,
          onErrorClick: handleErrorClick,
        },
        position: node.position,
      };
    });

    const mappedEdges: FlowEdge[] = flow.edges.map((edge) => {
      return {
        id: String(edge._id),
        source: edge.source,
        target: edge.target,
      };
    });

    console.log("✅ [Workflow] Setting React Flow nodes/edges", {
      mappedNodeCount: mappedNodes.length,
      nodesWithErrors: mappedNodes.filter(n => n.data.lastExecutionError).length,
      mappedNodesDetails: mappedNodes.map(n => ({
        id: n.id,
        nodeId: n.data.nodeId,
        type: n.type,
        hasError: !!n.data.lastExecutionError,
        errorRetryCount: n.data.lastExecutionError?.retryCount
      }))
    });

    setNodes(mappedNodes);
    setEdges(mappedEdges);
  // Note: handleErrorClick is stable (useCallback with []), but included for completeness
  }, [flow, dataUpdatedAt, setNodes, setEdges, handleErrorClick]);

  const mutationNewNode = useMutation({
    mutationKey: ["addNode"],
    mutationFn: (payload: Omit<INodes, "_id" | "nodeId">) =>
      createNewNode(flowId ?? "", payload),
    onSuccess: async () => {
      toast.success("Node created");
      await queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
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
      await queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
    },
    onError: (err: unknown) => {
      toast.error("Edge update failed");
      console.error(err);
    },
  });

  const mutationUpdateFlowPosition = useMutation({
    mutationKey: ["updateFlowPosition"],
    mutationFn: (args: {
      flowId: string;
      body: { position: INodePosition; nodeId: string };
    }) => updateFlowPosition(args.flowId, args.body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
    },
    onError: (err: unknown) => {
      toast.error("Edge update failed");
      console.error(err);
    },
  });

  const mutationDeleteNode = useMutation({
    mutationKey: ["deleteNode"],
    mutationFn: (body: { flowId: string; nodeId: string }) => deleteNode(body),
    onSuccess: async () => {
      toast.success("Node deleted");
      await queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
    },
    onError: (err: unknown) => {
      toast.error("Delete failed");
      console.error(err);
    },
  });

  const mutationDeleteEdge = useMutation({
    mutationKey: ["deleteEdge"],
    mutationFn: (body: { flowId: string; edgeId: string }) => deleteEdge(body),
    onSuccess: async () => {
      toast.success("Edge deleted");
      await queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
    },
    onError: (err: unknown) => {
      toast.error("Delete failed");
      console.error(err);
    },
  });

  const mutationToggleFlowActive = useMutation({
    mutationKey: ["toggleFlowActive"],
    mutationFn: (id: string) => toggleFlowActive(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["flows", flowId] });
      toast.success(
        flow?.isActive ? "Workflow deactivated" : "Workflow activated"
      );
    },
    onError: (err: unknown) => {
      toast.error("Failed to toggle workflow status");
      console.error(err);
    },
  });

  const onNodesDelete = useCallback(
    (deleted: FlowNode[]) => {
      if (!flowId) return;
      const first = deleted[0];
      if (first)
        mutationDeleteNode.mutate({
          flowId: flowId,
          nodeId: first.id,
        });
    },
    [mutationDeleteNode]
  );

  const onNodesChange = useCallback((changes: NodeChange<FlowNode>[]) => {
    setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot));
  }, []);

  const onNodeDragStop = useCallback(
    (_event: MouseEvent, node: FlowNode) => {
      if (!flowId) return;
      mutationUpdateFlowPosition.mutate({
        flowId: flowId,
        body: { position: node.position, nodeId: node.id },
      });
    },
    [mutationUpdateFlowPosition]
  );
  const onEdgesChange = useCallback((changes: EdgeChange<Edge>[]) => {
    changes.map((change) => {
      if (change.type === "remove" && flowId) {
        mutationDeleteEdge.mutate({ flowId: flowId, edgeId: change.id });
      }
    });
    setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot));
  }, []);

  const onConnect = useCallback(
    (params: Connection) => {
      if (!flowId) return;
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `e-${Date.now()}`;
      setEdges((eds) => addEdge({ id, ...params }, eds));
      if (params.source) {
        mutationUpsertEdge.mutate({
          sourceFlowId: flowId,
          edge: {
            _id: id as unknown as Types.ObjectId,
            source: String(params.source),
            target: String(params.target),
          },
        });
      }
    },
    [setEdges, mutationUpsertEdge]
  );

  function handleNewNodes(id: string) {
    const newNode: Omit<INodes, "_id" | "nodeId"> = {
      type: id,
      label: id,
      position: { x: 100, y: 0 },
    };
    mutationNewNode.mutate(newNode);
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

      {/* Error Panel - Always shown when errors exist, default collapsed */}
      {flowId && (
        <ErrorPanel
          flowId={flowId}
          highlightedNodeId={highlightedErrorNodeId}
        />
      )}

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

      <div className="absolute inset-0 z-20 flex justify-center items-end mb-24 pointer-events-none">
        <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-4 py-2 shadow-sm pointer-events-auto">
          <span className="text-sm font-medium">
            {flow?.isActive ? "Active" : "Inactive"}
          </span>
          <Switch
            checked={flow?.isActive ?? true}
            onCheckedChange={() => {
              if (!flowId) return;
              mutationToggleFlowActive.mutate(flowId);
            }}
          />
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
