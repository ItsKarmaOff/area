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
import { ServiceType, HttpMethod, IAction } from "@repo/types";
import { actions } from "@repo/actions";
import Gmail from "@/assets/gmail.svg";
import Facebook from "@/assets/facebook.svg";
import Discord from "@/assets/discord.svg";
import Linkedin from "@/assets/linkedin.svg";
import { useAuth } from "@/context/auth/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Trash2,
  Settings,
  Activity,
  Zap,
  Globe,
  Lock,
} from "lucide-react";
import { areaServices } from "@/services/areaService";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import toast from "react-hot-toast";

function Dashboard() {
  const { user } = useAuth();
  const ServiceLogo: Record<ServiceType, string> = {
    gmail: Gmail,
    facebook: Facebook,
    discord: Discord,
    linkedin: Linkedin,
  };

  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user?._id.toString() || ""),
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: areaServices.deleteServiceById,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Successfully removed!");
    },
  });

  const connectedServices = data?.length || 0;
  const totalServices = Object.keys(ServiceType).length;

  // Get actions for a specific service
  const getServiceActions = (serviceType: ServiceType): IAction[] => {
    return actions.filter((action: IAction) => action.service === serviceType);
  };

  // Get method icon based on HTTP method
  const getMethodIcon = (method: HttpMethod) => {
    switch (method) {
      case HttpMethod.GET:
        return <Globe className="h-4 w-4 text-blue-500" />;
      case HttpMethod.POST:
        return <Plus className="h-4 w-4 text-green-500" />;
      case HttpMethod.PUT:
        return <Settings className="h-4 w-4 text-yellow-500" />;
      case HttpMethod.DELETE:
        return <Trash2 className="h-4 w-4 text-red-500" />;
      default:
        return <Globe className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid gap-8">
          {/* Services Overview */}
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
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          )}
                        </div>

                        <div className="flex gap-2">
                          {isConnected ? (
                            <>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                  >
                                    <Settings className="h-4 w-4" />
                                    Configure
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2">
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
                                        <div className="w-6 h-6 bg-primary/20 rounded flex items-center justify-center text-xs font-bold">
                                          {serviceName.charAt(0)}
                                        </div>
                                      )}
                                      {serviceName} Actions
                                    </DialogTitle>
                                    <DialogDescription>
                                      Available actions for your {serviceName}{" "}
                                      service. These are the operations you can
                                      perform with this service.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="mt-6">
                                    {getServiceActions(type as ServiceType)
                                      .length > 0 ? (
                                      <div className="space-y-4">
                                        {getServiceActions(
                                          type as ServiceType
                                        ).map(
                                          (action: IAction, index: number) => (
                                            <Card
                                              key={`${action.name}-${index}`}
                                              className="p-4"
                                            >
                                              <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                  <div className="flex items-center gap-2 mb-2">
                                                    <Zap className="h-4 w-4 text-primary" />
                                                    <h4 className="font-semibold">
                                                      {action.name
                                                        .replace(/_/g, " ")
                                                        .replace(
                                                          /\b\w/g,
                                                          (l: string) =>
                                                            l.toUpperCase()
                                                        )}
                                                    </h4>
                                                    <div className="flex items-center gap-1">
                                                      {getMethodIcon(
                                                        action.method
                                                      )}
                                                      <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                                        {action.method}
                                                      </span>
                                                    </div>
                                                  </div>
                                                  <p className="text-sm text-muted-foreground mb-3">
                                                    {action.description}
                                                  </p>
                                                  <div className="space-y-2">
                                                    <div className="flex items-center gap-2 text-xs">
                                                      <Globe className="h-3 w-3" />
                                                      <span className="font-mono bg-muted/50 px-2 py-1 rounded text-[10px] break-all">
                                                        {action.endpoint}
                                                      </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs">
                                                      {action.canBeTriggered ? (
                                                        <>
                                                          <Zap className="h-3 w-3 text-green-500" />
                                                          <span className="text-green-600">
                                                            Can be used as
                                                            trigger
                                                          </span>
                                                        </>
                                                      ) : (
                                                        <>
                                                          <Lock className="h-3 w-3 text-gray-500" />
                                                          <span className="text-gray-500">
                                                            Action only
                                                          </span>
                                                        </>
                                                      )}
                                                    </div>
                                                  </div>
                                                </div>
                                              </div>
                                            </Card>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <div className="text-center py-8">
                                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                                          <Settings className="h-8 w-8 text-muted-foreground" />
                                        </div>
                                        <h3 className="text-lg font-semibold mb-2">
                                          No actions available
                                        </h3>
                                        <p className="text-muted-foreground text-sm">
                                          There are currently no actions defined
                                          for {serviceName}.
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="destructive" size="sm">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Disconnect {serviceName}?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This action cannot be undone. This will
                                      permanently disconnect your{" "}
                                      <span className="font-semibold">
                                        {serviceName}
                                      </span>{" "}
                                      service and remove your data from our
                                      servers.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      onClick={() => {
                                        const service = data?.find(
                                          (s) =>
                                            s.type === (type as ServiceType)
                                        );
                                        if (service)
                                          mutation.mutate(
                                            service._id.toString()
                                          );
                                      }}
                                    >
                                      Disconnect
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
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
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
