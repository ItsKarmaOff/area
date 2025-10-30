import { NoNodes } from "@/components/NoNodes";
import { SideBar } from "@/components/workflow/SideBar";
import { Switch } from "@/components/ui/switch";
import { ErrorPanel } from "@/components/workflow/ErrorPanel";
import { SendGoogleEmail } from "@/components/workflow/SendGoogleEmail";
import { ReceiveGoogleEmail } from "@/components/workflow/ReceiveGoogleEmail";
import {
  createNewNode,
  deleteEdge,
  deleteNode,
  getFlow,
  updateFlowPosition,
  upsertFlowEdge,
  toggleFlowActive,
} from "@/services/flows/flows";
import {
  IEdge,
  IFlow,
  INodeExecutionError,
  INodePosition,
  INodes,
} from "@repo/types";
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
import NewOutlookMail from "@/components/workflow/NewOutlookMail";
import NewDiscordMessage from "@/components/workflow/NewDiscordMessage";
import { SendDiscordMessage } from "@/components/workflow/SendDiscordMessage";
import NewGithubPush from "@/components/workflow/NewGithubPush";
import CreateGithubFork from "@/components/workflow/CreateGithubFork";
import CreateGithubIssue from "@/components/workflow/CreateGithubIssue";
import RunGithubWorkflow from "@/components/workflow/RunGithubWorkflow";
import GitlabAction from "@/components/workflow/GitlabAction";
import CreateGitlabIssue from "@/components/workflow/CreateGitlabIssue";
import { NewSpotifySavedTrack } from "@/components/workflow/NewSpotifySavedTrack";
import { AddSpotifyTrackToPlaylist } from "@/components/workflow/AddSpotifyTrackToPlaylist";
import { Types } from "mongoose";
import TriggerSchedule from "@/components/workflow/TriggerSchedule";

type FlowNodeData = {
  flowId?: string;
  nodeId?: string;
  type?: string;
  lastExecutionError?: INodeExecutionError | null;
  onErrorClick?: (nodeId: string) => void;
};
type FlowNode = Node<FlowNodeData>;
type FlowEdge = Edge;

const initialNodes: FlowNode[] = [];
const initialEdges: FlowEdge[] = [];

const nodeTypes: NodeTypes = {
  triggerSchedule: TriggerSchedule,
  sendGoogleEmail: SendGoogleEmail,
  receiveGoogleEmail: ReceiveGoogleEmail,
  newOutlookMail: NewOutlookMail,
  newDiscordMessage: NewDiscordMessage,
  sendDiscordMessage: SendDiscordMessage,
  newGithubPush: NewGithubPush,
  createGithubFork: CreateGithubFork,
  createGithubIssue: CreateGithubIssue,
  runGithubWorkflow: RunGithubWorkflow,
  eventGitlabDeployment: GitlabAction,
  eventGitlabIssue: GitlabAction,
  eventGitlabJob: GitlabAction,
  eventGitlabMergeRequest: GitlabAction,
  eventGitlabMilestone: GitlabAction,
  eventGitlabNote: GitlabAction,
  eventGitlabPipeline: GitlabAction,
  newGitlabPush: GitlabAction,
  eventGitlabRelease: GitlabAction,
  eventGitlabTag: GitlabAction,
  eventGitlabWikiPage: GitlabAction,
  createGitlabIssue: CreateGitlabIssue,
  newSpotifySavedTrack: NewSpotifySavedTrack,
  addSpotifyTrackToPlaylist: AddSpotifyTrackToPlaylist,
};

function Workflow() {
  const [nodes, setNodes] = useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const [highlightedErrorNodeId, setHighlightedErrorNodeId] = useState<
    string | null
  >(null);
  const [canvasHeight, setCanvasHeight] = useState("100vh");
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

  // Calculate canvas height dynamically based on navbar height
  useEffect(() => {
    const calculateCanvasHeight = () => {
      const navbar = document.querySelector("nav");
      if (navbar) {
        const navbarHeight = navbar.getBoundingClientRect().height;
        setCanvasHeight(`calc(100vh - ${navbarHeight}px)`);
      }
    };

    // Calculate on mount
    calculateCanvasHeight();

    // Recalculate on resize in case navbar height changes
    window.addEventListener("resize", calculateCanvasHeight);

    return () => window.removeEventListener("resize", calculateCanvasHeight);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { data: flow } = useQuery<IFlow>({
    queryKey: ["flows", flowId],
    queryFn: async () => {
      return await getFlow(flowId ?? "");
    },
    enabled: !!flowId,
  });

  useEffect(() => {
    if (!flow) return;

    const mappedNodes: FlowNode[] = flow.nodes.map((node) => {
      return {
        id: String(node._id),
        type: node.type,
        data: {
          flowId: flowId ?? undefined,
          nodeId: String(node.nodeId),
          type: node.label,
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

    setNodes(mappedNodes);
    setEdges(mappedEdges);
  }, [flow, setNodes, setEdges, handleErrorClick]);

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
          nodeId: first.data.nodeId || first.id,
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

      // Validation: Target node can only have 1 incoming connection
      if (params.target) {
        const targetHasIncomingConnection = edges.some(
          (edge) => edge.target === params.target
        );
        if (targetHasIncomingConnection) {
          const existingSourceNode = nodes.find(
            (n) => n.id === edges.find((e) => e.target === params.target)?.source
          );
          toast.error(
            `Target node already has an incoming connection from "${existingSourceNode?.data?.type || "another node"}". Maximum 1 incoming connection allowed.`
          );
          return;
        }
      }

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
    [setEdges, mutationUpsertEdge, edges, nodes, flowId]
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
    //<div className="h-[90vh] relative">
    <div className="w-screen relative" style={{ height: canvasHeight }}>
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
          className="fixed top-30 right-10 z-10 pointer-events-auto"
          onClick={() => setIsSideBarOpen((v) => !v)}
        >
          <div className="flex w-[45px] h-[45px] justify-center items-center cursor-pointer border border-black  bg-white rounded-md">
            <Plus />
          </div>
        </div>
      </div>

      <div className="absolute inset-0 z-20 flex justify-center items-end mb-16 pointer-events-none">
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
