import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ServiceType } from "@repo/types"
import Gmail from "@/assets/gmail.svg";
import Facebook from "@/assets/facebook.svg";
import { useAuth } from "@/context/auth/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Plus, Trash2, Settings, Activity } from "lucide-react";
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
    discord: "undefined",
  };

  const { data, status, error } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user?._id.toString() || "")
  })

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: areaServices.deleteServiceById,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Successfully removed!")
    }
  })

  const connectedServices = data?.length || 0;
  const totalServices = Object.keys(ServiceType).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground mt-2">
                Welcome back, {user?.name || 'User'}! Manage your connected services.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-bold">{connectedServices}/{totalServices}</div>
                <div className="text-sm text-muted-foreground">Services Connected</div>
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
                  const isConnected = data?.some(service => service.type === type as ServiceType);
                  const serviceName = type.charAt(0).toUpperCase() + type.slice(1);
                  return (
                    <Card key={type} className={`relative transition-all duration-200 hover:shadow-md ${isConnected
                        ? 'border-primary/20 bg-primary/5'
                        : 'border-border hover:border-primary/50'
                      }`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${isConnected ? 'bg-primary/10' : 'bg-muted'
                              }`}>
                              {ServiceLogo[type as ServiceType] !== "undefined" ? (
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
                                {isConnected ? 'Connected' : 'Not connected'}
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
                              <Button variant="outline" size="sm" className="flex-1">
                                <Settings className="h-4 w-4" />
                                Configure
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="destructive" size="sm">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Disconnect {serviceName}?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This action cannot be undone. This will permanently disconnect your{' '}
                                      <span className="font-semibold">{serviceName}</span> service and remove
                                      your data from our servers.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      onClick={() => {
                                        const service = data?.find(s => s.type === type as ServiceType);
                                        if (service) mutation.mutate(service._id.toString());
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
  )
}

export default Dashboard
