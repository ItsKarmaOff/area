import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router"
import { KeyboardAvoidingView, View } from "react-native"
import { Text } from "react-native"
import { activateWorkflow, createNewNode, deleteEdge, deleteNode, getFlow, updateFlowPosition, upsertFlowEdge } from "~/services/flows/flows";
import {
  addEdge,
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

import NewOutlookMailReceived from "@/components/workflow/NewOutlookMailReceived";
import NewDiscordMessage from "@/components/workflow/NewDiscordMessage";
import { SendDiscordMessage } from "@/components/workflow/SendDiscordMessage";
import NewGithubPush from "@/components/workflow/NewGithubPush";
import { ScheduleNode } from "@/components/workflow/Schedule";
import { SendEmail } from "@/components/workflow/SendMail";
import { useCallback, useEffect, useState } from "react";
import { IEdge, IFlow, INodePosition, INodes } from "~/types/schemas/Flows";
import { toast } from "@backpackapp-io/react-native-toast";
import { Types } from "mongoose";

type FlowNodeData = { label: string };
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
};

function Workflow() {
  const { id } = useLocalSearchParams();

  const [nodes, setNodes] = useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const queryClient = useQueryClient();
  const flowId = id as string | undefined;


  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { data: flow } = useQuery<IFlow>({
    queryKey: ["flow"],
    queryFn: async () => {
      return await getFlow(flowId ?? "");
    },
  });

  useEffect(() => {
    if (!flow) return;
    const mappedNodes: FlowNode[] = flow.nodes.map((node) => {
      return {
        id: String(node._id),
        type: node.type,
        data: { label: node.label, nodeId: node.nodeId },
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
  }, [flow, setNodes, setEdges]);

  const mutationNewNode = useMutation({
    mutationKey: ["addNode"],
    mutationFn: (payload: Omit<INodes, "_id" | "nodeId">) =>
      createNewNode(flowId ?? "", payload),
    onSuccess: async () => {
      toast.success("Node created");
      await queryClient.invalidateQueries({ queryKey: ["flow"] });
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
      await queryClient.invalidateQueries({ queryKey: ["flow"] });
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
      await queryClient.invalidateQueries({ queryKey: ["flow"] });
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
      await queryClient.invalidateQueries({ queryKey: ["flow"] });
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
      await queryClient.invalidateQueries({ queryKey: ["flow"] });
    },
    onError: (err: unknown) => {
      toast.error("Delete failed");
      console.error(err);
    },
  });

  const mutationActivateWorkflow = useMutation({
    mutationKey: ["activateWorkflow"],
    mutationFn: (id: string) => activateWorkflow(id),
    onSuccess: async () => {
      toast.success("Workflow executed");
    },
    onError: (err: unknown) => {
      toast.error("Workflow failed");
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
    <>
      <Stack.Screen options={{ title: 'Workflow' }} />
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <View>
          <Text>Workflow Screen: {flowId}</Text>
        </View>
      </KeyboardAvoidingView>
    </>
  )
}

export default Workflow

