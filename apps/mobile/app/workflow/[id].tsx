import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, TouchableOpacity, Text, Switch } from 'react-native';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/components/ui/dialog';
import {
  toggleFlowActive,
  createNewNode,
  deleteEdge,
  deleteNode,
  getFlow,
  /* updateFlowPosition, */
  upsertFlowEdge,
} from '~/services/flows/flows';
import {
  addEdge,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  NodeTypes,
  applyEdgeChanges,
  EdgeChange,
} from '@xyflow/react';

import NewDiscordMessage from '@/components/workflow/NewDiscordMessage';
import { SendDiscordMessage } from '@/components/workflow/SendDiscordMessage';
import { NewGithubPush } from '@/components/workflow/NewGithubPush';
import { ScheduleNode } from '@/components/workflow/Schedule';
import { SendGoogleEmail } from '@/components/workflow/SendGoogleEmail';
import React, { useCallback, useEffect, useState } from 'react';
import { IEdge, IFlow, /* INodePosition, */ INodes } from '~/types/schemas/Flows';
import { toast } from '@backpackapp-io/react-native-toast';
import { Button } from '~/components/ui/button';
import { Container } from '~/components/Container';
import { FlatList } from 'react-native-gesture-handler';
import { Card, CardContent } from '~/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { actions } from '~/actions/actions';
import { FlowType } from '~/types';
import { SideBar } from '@/components/workflow/SideBar';
import { X } from 'lucide-react-native';
import { CreateGitlabIssue } from '~/components/workflow/CreateGitlabIssue';
import { GitlabAction } from '~/components/workflow/GitlabAction';
import { CreateGithubFork } from '~/components/workflow/CreateGithubFork';
import { RunGithubWorkflow } from '~/components/workflow/RunGithubWorkflow';
import { ReceiveGoogleEmail } from '~/components/workflow/ReceiveGoogleEmail';
import SlackActions from '~/components/workflow/SlackActions';
import { NewSpotifySavedTrack } from '@/components/workflow/NewSpotifySavedTrack';
import { AddSpotifyTrackToPlaylist } from '@/components/workflow/AddSpotifyTrackToPlaylist';

type FlowNodeData = { label: string; nodeId?: string };
type FlowNode = Node<FlowNodeData>;
type FlowEdge = Edge;

const initialNodes: FlowNode[] = [];
const initialEdges: FlowEdge[] = [];

const nodeTypes: NodeTypes = {
  triggerSchedule: ScheduleNode,
  sendGoogleEmail: SendGoogleEmail,
  receiveGoogleEmail: ReceiveGoogleEmail,
  eventSlackMessage: SlackActions,
  newSlackMessage: SlackActions,
  newDiscordMessage: NewDiscordMessage,
  sendDiscordMessage: SendDiscordMessage,
  newGithubPush: NewGithubPush,
  createGithubFork: CreateGithubFork,
  //createGithubIssue: CreateGithubIssue,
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
  const { id } = useLocalSearchParams();

  const [nodes, setNodes] = useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);
  const [connectedTargets, setConnectedTargets] = useState<Record<string, string[]>>({});
  const [, setShowSelector] = useState<Record<string, boolean>>({});
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const [openNodeDialog, setOpenNodeDialog] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const queryClient = useQueryClient();
  const flowId = id as string | undefined;

  const { data: flow } = useQuery<IFlow>({
    queryKey: ['flow'],
    queryFn: async () => {
      return await getFlow(flowId ?? '');
    },
  });

  useEffect(() => {
    if (flow && typeof flow.isActive === 'boolean') {
      setIsActive(flow.isActive);
    }
  }, [flow]);

  const mutationToggleWorkflow = useMutation({
    mutationKey: ['toggleWorkflow'],
    mutationFn: async () => {
      await toggleFlowActive(flowId ?? '');
    },
    onSuccess: async () => {
      toast.success('Workflow status updated');
      await queryClient.invalidateQueries({ queryKey: ['flow'] });
    },
    onError: (err: unknown) => {
      toast.error('Update failed');
      console.error(err);
    },
  });

  useEffect(() => {
    if (!flow) return;
    /*flow.nodes.forEach((node) => {
      console.log('node:', node);
    });*/
    const mappedNodes: FlowNode[] = flow.nodes.map((node) => {
      return {
        id: String(node._id),
        type: node.type,
        data: { label: node.type, nodeId: String(node.nodeId) },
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
    mutationKey: ['addNode'],
    mutationFn: (payload: Omit<INodes, '_id' | 'nodeId'>) => createNewNode(flowId ?? '', payload),
    onSuccess: async () => {
      toast.success('Node created');
      await queryClient.invalidateQueries({ queryKey: ['flow'] });
    },
    onError: (err: unknown) => {
      toast.error('Create failed');
      console.error(err);
    },
  });

  const mutationUpsertEdge = useMutation({
    mutationKey: ['upsertEdge'],
    mutationFn: (args: { sourceFlowId: string; edge: IEdge }) =>
      upsertFlowEdge(args.sourceFlowId, args.edge),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['flow'] });
    },
    onError: (err: unknown) => {
      toast.error('Edge update failed');
      console.error(err);
    },
  });

  /*   const mutationUpdateFlowPosition = useMutation({
    mutationKey: ['updateFlowPosition'],
    mutationFn: (args: { flowId: string; body: { position: INodePosition; nodeId: string } }) =>
      updateFlowPosition(args.flowId, args.body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['flow'] });
    },
    onError: (err: unknown) => {
      toast.error('Edge update failed');
      console.error(err);
    },
  }); */

  const mutationDeleteNode = useMutation({
    mutationKey: ['deleteNode'],
    mutationFn: (body: { flowId: string; nodeId: string }) => deleteNode(body),
    onSuccess: async () => {
      toast.success('Node deleted');
      await queryClient.invalidateQueries({ queryKey: ['flow'] });
    },
    onError: (err: unknown) => {
      toast.error('Delete failed');
      console.error(err);
    },
  });

  const mutationDeleteEdge = useMutation({
    mutationKey: ['deleteEdge'],
    mutationFn: (body: { flowId: string; edgeId: string }) => deleteEdge(body),
    onSuccess: async () => {
      toast.success('Edge deleted');
      await queryClient.invalidateQueries({ queryKey: ['flow'] });
    },
    onError: (err: unknown) => {
      toast.error('Delete failed');
      console.error(err);
    },
  });

  /*const mutationActivateWorkflow = useMutation({
    mutationKey: ['activateWorkflow'],
    mutationFn: (id: string) => activateWorkflow(id),
    onSuccess: async () => {
      toast.success('Workflow executed');
    },
    onError: (err: unknown) => {
      toast.error('Workflow failed');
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
  );*/

  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) => {
      changes.map((change) => {
        if (change.type === 'remove' && flowId) {
          mutationDeleteEdge.mutate({ flowId: flowId, edgeId: change.id });
        }
      });
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot));
    },
    [flowId, mutationDeleteEdge, setEdges]
  );

  /*const onConnect = useCallback(
    (params: Connection) => {
      if (!flowId) return;
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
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
  );*/

  function handleNewNodes(id: string) {
    const newNode: Omit<INodes, '_id' | 'nodeId'> = {
      type: id,
      label: id,
      position: { x: 100, y: 0 },
    };
    mutationNewNode.mutate(newNode);
    setIsSideBarOpen(false);
  }

  const renderNode = ({ item }: { item: FlowNode }) => {
    const nodeConnectedTargets = connectedTargets[item.id] || [];
    //const nodeShowSelector = showSelector[item.id] || false;

    // Find action info for this node type
    const actionInfo = actions.find((action) => action.id === (item.type as FlowType));

    // Find existing edges for display
    const connectedEdges = edges.filter(
      (edge) => edge.source === item.id || edge.target === item.id
    );

    const handleAddEdgeClick = () => {
      // Allow reactions and both nodes to create outgoing connections
      // Only triggers (type === 0) are restricted from having incoming connections
      setShowSelector((prev) => ({ ...prev, [item.id]: true }));
      setConnectedTargets((prev) => ({
        ...prev,
        [item.id]: [...(prev[item.id] || []), ''],
      }));
    };

    const handleRemoveEdge = (index: number) => {
      setConnectedTargets((prev) => ({
        ...prev,
        [item.id]: (prev[item.id] || []).filter((_, i) => i !== index),
      }));
    };

    const handleSelectTarget = (index: number, targetId: string) => {
      setConnectedTargets((prev) => ({
        ...prev,
        [item.id]: (prev[item.id] || []).map((t, i) => (i === index ? targetId : t)),
      }));
    };

    const handleSaveEdges = () => {
      // Reactions can now create outgoing connections (chaining)
      // Validation is done per target node below

      nodeConnectedTargets.forEach((targetId) => {
        if (!targetId || !flowId) return;

        const edgeExists = edges.some(
          (edge) =>
            (edge.source === item.id && edge.target === targetId) ||
            (edge.target === item.id && edge.source === targetId)
        );

        if (edgeExists) {
          toast.error(`Edge between ${item.id} and ${targetId} already exists`);
          return;
        }

        const targetNode = nodes.find((n) => n.id === targetId);
        const targetNodeAction = actions.find(
          (action) => action.id === (targetNode?.type as FlowType)
        );

        // Validation: All nodes can only connect to REACTION or BOTH nodes
        // (Actions, Reactions, and Both can all chain to Reactions or Both)
        if (targetNodeAction?.type === 0) {
          toast.error(
            `Cannot connect to ACTION nodes. Only REACTION or BOTH nodes can be targets.`
          );
          return;
        }

        // Validation: Target node can only have 1 incoming connection
        const targetHasIncomingConnection = edges.some((edge) => edge.target === targetId);
        if (targetHasIncomingConnection) {
          const existingSourceNode = nodes.find(
            (n) => n.id === edges.find((e) => e.target === targetId)?.source
          );
          const existingSourceAction = actions.find(
            (action) => action.id === (existingSourceNode?.type as FlowType)
          );
          toast.error(
            `Target node already has an incoming connection from "${existingSourceAction?.title || existingSourceNode?.data.label}". Maximum 1 IN connection allowed.`
          );
          return;
        }

        const edgeId =
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `e-${Date.now()}`;

        const newEdge = {
          id: edgeId,
          source: item.id,
          target: targetId,
        };

        setEdges((eds) => addEdge(newEdge, eds));

        // Don't send _id for new edges - let the server generate a proper ObjectId
        mutationUpsertEdge.mutate({
          sourceFlowId: flowId,
          edge: {
            source: item.id,
            target: targetId,
          },
        });
      });

      toast.success('Edges added');
      setConnectedTargets((prev) => ({ ...prev, [item.id]: [] }));
      setShowSelector((prev) => ({ ...prev, [item.id]: false }));
    };

    const renderNodeComponent = () => {
      if (!actionInfo?.id || !item.type) return null;

      const nodeId = item.data.nodeId || item.id;
      const NodeComponent = nodeTypes[item.type as keyof typeof nodeTypes] as any;

      if (!NodeComponent) {
        return (
          <View className="p-4">
            <Text className="text-center text-gray-500">
              Configuration panel for {actionInfo.title} is not available yet.
            </Text>
          </View>
        );
      }

      return <NodeComponent data={{ label: item.type, nodeId }} />;
    };

    return (
      <>
        <TouchableOpacity
          onPress={() => setOpenNodeDialog(item.id)}
          activeOpacity={0.7}
          className="mb-4">
          <Card className="border-border/50 bg-card shadow-sm shadow-black/5">
            <CardContent className="gap-4 p-5">
              <View className="flex-row items-start justify-between">
                <View className="flex-1 flex-row items-start gap-3">
                  {actionInfo &&
                    actionInfo.icon &&
                    React.createElement(actionInfo.icon, {
                      size: 28,
                      className: 'text-primary',
                    })}
                  <View className="flex-1">
                    <Text className="text-base font-semibold leading-tight">
                      {actionInfo?.title || item.data.label}
                    </Text>
                    <Text className="mt-1 text-xs text-muted-foreground">ID: {item.id}</Text>
                    {actionInfo && (
                      <View className="mt-2 flex-row flex-wrap gap-2">
                        <View className="rounded-full bg-blue-100 px-2.5 py-1">
                          <Text className="text-xs font-medium text-blue-800">
                            {actionInfo.service.toUpperCase()}
                          </Text>
                        </View>
                        <View
                          className={`rounded-full px-2.5 py-1 ${
                            actionInfo.type === 0
                              ? 'bg-green-100'
                              : actionInfo.type === 1
                                ? 'bg-orange-100'
                                : 'bg-purple-100'
                          }`}>
                          <Text
                            className={`text-xs font-medium ${
                              actionInfo.type === 0
                                ? 'text-green-800'
                                : actionInfo.type === 1
                                  ? 'text-orange-800'
                                  : 'text-purple-800'
                            }`}>
                            {actionInfo.type === 0
                              ? 'ACTION'
                              : actionInfo.type === 1
                                ? 'REACTION'
                                : 'BOTH'}
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
                <Button
                  variant="ghost"
                  onPress={() => {
                    if (flowId && item.data.nodeId) {
                      mutationDeleteNode.mutate({ flowId, nodeId: item.data.nodeId });
                    }
                  }}
                  className="p-2">
                  <X size={20} color={'#ef4444'} />
                </Button>
              </View>
              {/* Connections Section - Separated IN/OUT */}
              <View className="gap-3 border-t border-border/50 pt-4">
                {/* Incoming Connections (IN) - Hidden for ACTION nodes */}
                {actionInfo?.type !== 0 && (
                  <View>
                    <View className="flex-row items-center gap-2">
                      <Text className="text-sm font-semibold text-foreground">
                        ← Incoming Connections (IN)
                      </Text>
                      <View className="rounded-full bg-blue-100 px-2 py-0.5">
                        <Text className="text-xs font-medium text-blue-800">
                          {edges.filter((e) => e.target === item.id).length}/1
                        </Text>
                      </View>
                    </View>
                    {edges.filter((e) => e.target === item.id).length > 0 ? (
                      <View className="mt-2 gap-2">
                        {edges
                          .filter((e) => e.target === item.id)
                          .map((edge) => {
                            const sourceNode = nodes.find((n) => n.id === edge.source);
                            const sourceAction = actions.find(
                              (action) => action.id === (sourceNode?.type as FlowType)
                            );
                            return (
                              <View
                                key={edge.id}
                                className="flex-row items-center justify-between rounded-lg bg-blue-50 p-3">
                                <View className="flex-1 flex-row items-center gap-2">
                                  <Text className="text-sm font-medium text-blue-600">←</Text>
                                  <Text className="flex-1 text-sm font-medium" numberOfLines={1}>
                                    {sourceAction?.title || sourceNode?.data.label || edge.source}
                                  </Text>
                                </View>
                                <Button
                                  variant="ghost"
                                  className="h-8 w-8 p-0"
                                  onPress={() => {
                                    onEdgesChange([{ type: 'remove', id: edge.id }]);
                                  }}>
                                  <X size={16} color={'#ef4444'} />
                                </Button>
                              </View>
                            );
                          })}
                      </View>
                    ) : (
                      <Text className="mt-2 text-sm text-muted-foreground">
                        No incoming connection (max 1)
                      </Text>
                    )}
                  </View>
                )}

                {/* Outgoing Connections (OUT) */}
                <View>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm font-semibold text-foreground">
                      → Outgoing Connections (OUT)
                    </Text>
                    <View className="rounded-full bg-green-100 px-2 py-0.5">
                      <Text className="text-xs font-medium text-green-800">
                        {edges.filter((e) => e.source === item.id).length}
                      </Text>
                    </View>
                  </View>
                  {edges.filter((e) => e.source === item.id).length > 0 ? (
                    <View className="mt-2 gap-2">
                      {edges
                        .filter((e) => e.source === item.id)
                        .map((edge) => {
                          const targetNode = nodes.find((n) => n.id === edge.target);
                          const targetAction = actions.find(
                            (action) => action.id === (targetNode?.type as FlowType)
                          );
                          return (
                            <View
                              key={edge.id}
                              className="flex-row items-center justify-between rounded-lg bg-green-50 p-3">
                              <View className="flex-1 flex-row items-center gap-2">
                                <Text className="text-sm font-medium text-green-600">→</Text>
                                <Text className="flex-1 text-sm font-medium" numberOfLines={1}>
                                  {targetAction?.title || targetNode?.data.label || edge.target}
                                </Text>
                              </View>
                              <Button
                                variant="ghost"
                                className="h-8 w-8 p-0"
                                onPress={() => {
                                  onEdgesChange([{ type: 'remove', id: edge.id }]);
                                }}>
                                <X size={16} color={'#ef4444'} />
                              </Button>
                            </View>
                          );
                        })}
                    </View>
                  ) : (
                    <Text className="mt-2 text-sm text-muted-foreground">
                      No outgoing connections
                    </Text>
                  )}
                </View>

                {/* Add Edges Section */}
                <View className="gap-3">
                  <Button className="w-full bg-primary" onPress={handleAddEdgeClick}>
                    <Text className="font-medium text-primary-foreground">
                      + Add Outgoing Connection
                    </Text>
                  </Button>

                  {nodeConnectedTargets.length > 0 && (
                    <>
                      <View className="gap-2">
                        {nodeConnectedTargets.map((_, index) => (
                          <View
                            key={index}
                            className="flex-row items-center gap-2 rounded-lg bg-muted/50 p-3">
                            <View className="min-w-0 flex-1">
                              <Select
                                value={{
                                  value: nodeConnectedTargets[index],
                                  label: nodeConnectedTargets[index]
                                    ? `${nodes.find((n) => n.id === nodeConnectedTargets[index])?.data.label || nodeConnectedTargets[index]}`
                                    : '',
                                }}
                                onValueChange={(option) =>
                                  option && handleSelectTarget(index, option.value)
                                }>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select target node" />
                                </SelectTrigger>
                                <SelectContent>
                                  {nodes
                                    .filter((n) => {
                                      if (n.id === item.id) return false;

                                      const isAlreadyConnected = connectedEdges.some(
                                        (edge) =>
                                          (edge.source === item.id && edge.target === n.id) ||
                                          (edge.target === item.id && edge.source === n.id)
                                      );
                                      if (isAlreadyConnected) return false;

                                      const isAlreadySelected = nodeConnectedTargets.includes(n.id);
                                      if (isAlreadySelected) return false;

                                      const targetNodeAction = actions.find(
                                        (action) => action.id === (n.type as FlowType)
                                      );

                                      // Filter: Can only connect to REACTION (type 1) or BOTH (type 2) nodes
                                      // Cannot connect to ACTION (type 0) nodes
                                      if (targetNodeAction?.type === 0) {
                                        return false;
                                      }

                                      // Filter: Can only connect to nodes that don't have an incoming connection yet
                                      const nodeHasIncomingConnection = edges.some(
                                        (edge) => edge.target === n.id
                                      );
                                      if (nodeHasIncomingConnection) {
                                        return false;
                                      }

                                      return true;
                                    })
                                    .map((n) => {
                                      const targetAction = actions.find(
                                        (action) => action.id === (n.type as FlowType)
                                      );
                                      return (
                                        <SelectItem
                                          key={n.id}
                                          value={n.id}
                                          label={targetAction?.title || n.data.label}>
                                          {targetAction?.title || n.data.label}
                                        </SelectItem>
                                      );
                                    })}
                                </SelectContent>
                              </Select>
                            </View>
                            <Button
                              variant="ghost"
                              className="h-10 w-10 p-0"
                              onPress={() => handleRemoveEdge(index)}>
                              <X size={18} color={'#ef4444'} />
                            </Button>
                          </View>
                        ))}
                      </View>
                      <Button className="w-full bg-green-600" onPress={handleSaveEdges}>
                        <Text className="font-semibold text-white">Save Connections</Text>
                      </Button>
                    </>
                  )}
                </View>
              </View>
            </CardContent>
          </Card>
        </TouchableOpacity>

        <Dialog
          open={openNodeDialog === item.id}
          onOpenChange={(open) => {
            if (!open) setOpenNodeDialog(null);
          }}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{actionInfo?.title || item.data.label}</DialogTitle>
            </DialogHeader>
            {renderNodeComponent()}
          </DialogContent>
        </Dialog>
      </>
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: flow?.name || 'Workflow' }} />
      <Container>
        <View className="flex-1">
          {/* Workflow Header */}
          <View className="gap-4 border-b border-border/50 bg-card px-4 py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-xl font-bold">{flow?.name || 'Workflow'}</Text>
                <Text className="mt-1 text-sm text-muted-foreground">
                  {nodes.length} {nodes.length === 1 ? 'node' : 'nodes'} • {edges.length}{' '}
                  {edges.length === 1 ? 'connection' : 'connections'}
                </Text>
              </View>
              <View className="flex-row items-center gap-3">
                <Text className="text-sm font-medium text-muted-foreground">
                  {isActive ? 'Active' : 'Inactive'}
                </Text>
                <Switch
                  value={isActive}
                  onValueChange={() => {
                    setIsActive((prev) => !prev);
                    mutationToggleWorkflow.mutate();
                  }}
                  thumbColor={isActive ? '#22c55e' : '#e2e8f0'}
                  trackColor={{ false: '#f1f5f9', true: '#bbf7d0' }}
                />
              </View>
            </View>
            <Button
              className="w-full bg-primary"
              onPress={() => setIsSideBarOpen(true)}
              size="default">
              <Text className="font-semibold text-primary-foreground">+ Add Node</Text>
            </Button>
          </View>

          {/* Nodes List */}
          <FlatList
            data={nodes}
            renderItem={renderNode}
            keyExtractor={(item) => item.id}
            extraData={edges}
            contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View className="items-center justify-center py-12">
                <Text className="text-center text-base text-muted-foreground">
                  No nodes yet. Tap &quot;Add Node&quot; to get started.
                </Text>
              </View>
            }
          />
        </View>
      </Container>

      <SideBar
        isOpen={isSideBarOpen}
        onClose={() => setIsSideBarOpen(false)}
        handleNewNodes={handleNewNodes}
      />
    </>
  );
}

export default Workflow;
