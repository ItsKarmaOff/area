import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Trash2,
  Settings,
  Activity,
  Zap,
  ChevronRight,
} from "lucide-react";
import Gmail from "@/assets/gmail.svg";
import Facebook from "@/assets/facebook.svg";
import { ServiceType } from "@repo/types";
import { areaServices } from "@/services/areaService";
import toast from "react-hot-toast";
import { getFlows, createFlow, deleteFlow } from "@/services/flows/flows";

function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const ServiceLogo: Record<ServiceType, string> = {
    google: Gmail,
    facebook: Facebook,
    discord: "undefined",
    github: "undefined",
    gitlab: "undefined",
    linkedin: "undefined",
    microsoft: "undefined",
  };

  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user?._id.toString() || ""),
  });

  const deleteServiceMutation = useMutation({
    mutationFn: areaServices.deleteServiceById,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Service disconnected");
    },
    onError: () => toast.error("Failed to disconnect service"),
  });

  const { data: userFlows } = useQuery({
    queryKey: ["flows"],
    queryFn: getFlows,
  });

  const [openCreate, setOpenCreate] = useState(false);
  const [flowName, setFlowName] = useState("");

  const createFlowMutation = useMutation({
    mutationFn: (name: string) => createFlow(name),
    onSuccess: async () => {
      setOpenCreate(false);
      setFlowName("");
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
      toast.success("Flow created");
    },
    onError: () => toast.error("Failed to create flow"),
  });

  const deleteFlowMutation = useMutation({
    mutationFn: (id: string) => deleteFlow(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
      toast.success("Flow deleted");
    },
    onError: () => toast.error("Failed to delete flow"),
  });

  const handleCreateFlow = () => {
    const name = flowName.trim();
    if (!name) {
      toast.error("Please enter a flow name");
      return;
    }
    createFlowMutation.mutate(name);
  };

  const connectedServices = data?.length || 0;
  const totalServices = Object.keys(ServiceType).length;

  // const getServiceActions = (serviceType: ServiceType): IAction[] =>
  //   actions.filter((action: IAction) => action.service === serviceType);

  // const getMethodIcon = (method: HttpMethod) => {
  //   switch (method) {
  //     case HttpMethod.GET:
  //       return <Globe className="h-4 w-4 text-blue-500" />;
  //     case HttpMethod.POST:
  //       return <Plus className="h-4 w-4 text-green-500" />;
  //     case HttpMethod.PUT:
  //       return <Settings className="h-4 w-4 text-yellow-500" />;
  //     case HttpMethod.DELETE:
  //       return <Trash2 className="h-4 w-4 text-red-500" />;
  //     default:
  //       return <Globe className="h-4 w-4 text-gray-500" />;
  //   }
  // };

  const goToFlow = (id: string) => {
    window.location.href = `/workflow?id=${id}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground mt-2">
                Welcome back, {user?.name || "User"}! Manage your connected
                services.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {connectedServices}/{totalServices}
                </div>
                <div className="text-sm text-muted-foreground">
                  Services Connected
                </div>
              </div>
              <Activity className="h-8 w-8 text-primary" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid gap-8">
          <Card className="border-none shadow-lg">
            <CardHeader className="pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Settings className="h-6 w-6" />
                    Your Services
                  </CardTitle>
                  <CardDescription className="text-base mt-2">
                    Connect and manage your third-party services
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.keys(ServiceType).map((type) => {
                  const isConnected = data?.some(
                    (service) => service.type === (type as ServiceType)
                  );
                  const serviceName =
                    type.charAt(0).toUpperCase() + type.slice(1);
                  return (
                    <Card
                      key={type}
                      className={`relative transition-all duration-200 hover:shadow-md ${
                        isConnected
                          ? "border-primary/20 bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`p-2 rounded-lg ${
                                isConnected ? "bg-primary/10" : "bg-muted"
                              }`}
                            >
                              {ServiceLogo[type as ServiceType] !==
                              "undefined" ? (
                                <img
                                  src={ServiceLogo[type as ServiceType]}
                                  alt={serviceName}
                                  width={24}
                                  height={24}
                                  className="object-contain"
                                />
                              ) : (
                                <div className="w-6 h-6 bg-muted-foreground/20 rounded flex items-center justify-center text-xs font-bold">
                                  {serviceName.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div>
                              <h3 className="font-semibold">{serviceName}</h3>
                              <p className="text-sm text-muted-foreground">
                                {isConnected ? "Connected" : "Not connected"}
                              </p>
                            </div>
                          </div>
                          {isConnected && (
                            <div className="w-3 h-3 bg-green-500 rounded-full" />
                          )}
                        </div>

                        <div className="flex gap-2">
                          {isConnected ? (
                            <>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => {
                                  const service = data?.find(
                                    (s) => s.type === (type as ServiceType)
                                  );
                                  if (service)
                                    deleteServiceMutation.mutate(
                                      service._id.toString()
                                    );
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          ) : (
                            <Button className="w-full" size="sm">
                              <Plus className="h-4 w-4" />
                              Connect
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Settings className="h-6 w-6" />
                    Create a workflow
                  </CardTitle>
                  <CardDescription className="text-base mt-2">
                    Create and manage your flows
                  </CardDescription>
                </div>

                <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                  <DialogTrigger>
                    <DialogTrigger asChild>
                      <div className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-sm hover:bg-primary/90 cursor-pointer select-none">
                        <Plus className="h-4 w-4 mr-2" />
                        New Flow
                      </div>
                    </DialogTrigger>
                  </DialogTrigger>

                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create a new flow</DialogTitle>
                      <DialogDescription>
                        Pick a name for your flow
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid gap-2">
                        <Label htmlFor="flowName">Flow name</Label>
                        <Input
                          id="flowName"
                          placeholder="ex: Send mail every 10 seconds"
                          value={flowName}
                          onChange={(e) => setFlowName(e.target.value)}
                          disabled={createFlowMutation.isPending}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setOpenCreate(false)}
                          disabled={createFlowMutation.isPending}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleCreateFlow}
                          disabled={createFlowMutation.isPending}
                        >
                          {createFlowMutation.isPending
                            ? "Creating..."
                            : "Create"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>

            <CardContent>
              {(!userFlows || userFlows.length === 0) && (
                <div className="text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                    <Zap className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-1">No flows yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Create your first automation by clicking “New Flow”.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.isArray(userFlows) &&
                  userFlows.map((flow: any) => (
                    <div key={flow._id} className="group relative">
                      <Card
                        onClick={() => goToFlow(flow._id.toString())}
                        className="transition-all duration-200 hover:shadow-md hover:border-primary/30 cursor-pointer"
                      >
                        <CardContent className="p-5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                <span className="font-semibold">
                                  {(flow.name?.[0] || "F").toUpperCase()}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold truncate">
                                  {flow.name || "Untitled Flow"}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {flow.nodes?.length || 0} nodes •{" "}
                                  {flow.edges?.length || 0} edges
                                </p>
                              </div>
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                          </div>
                        </CardContent>
                      </Card>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFlowMutation.mutate(flow._id.toString());
                        }}
                        className="absolute top-2 right-2 p-2 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/90"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
