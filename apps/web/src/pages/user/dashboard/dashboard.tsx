import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { ServiceType } from "@repo/types";
import { useAuth } from "@/context/auth/auth";
import { useQuery } from "@tanstack/react-query";
import { Settings } from "lucide-react";
import { areaServices } from "@/services/areaService";
import DashboardHeader from "./dashboardHeader";
import ServiceCard from "./serviceCard";
import { useTranslation } from "react-i18next";
import FlowsPanel from "./FlowPanel";

function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user?._id.toString() || ""),
  });

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader data={data} />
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
                    {t("dashboard.card.title")}
                  </CardTitle>
                  <CardDescription className="text-base mt-2">
                    {t("dashboard.card.description")}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.keys(ServiceType).map((type) => {
                  if (type === ServiceType.area) return null; // Ne pas afficher AREA lui-même
                  const isConnected = data?.some(
                    (service) => service.type === (type as ServiceType)
                  );
                  const serviceName =
                    type.charAt(0).toUpperCase() + type.slice(1);
                  return (
                    <ServiceCard
                      key={type}
                      type={type}
                      isConnected={isConnected}
                      serviceName={serviceName}
                      data={data}
                    ></ServiceCard>
                  );
                })}
              </div>
            </CardContent>
          </Card>
          <FlowsPanel />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
