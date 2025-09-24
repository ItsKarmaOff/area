import { useAuth } from "@/context/auth/auth";
import { IAreaService, ServiceType } from "@repo/types";
import { Activity } from "lucide-react";
import { useTranslation } from "react-i18next";

interface DashboardHeaderProps {
  data: IAreaService[] | undefined;
}
function DashboardHeader({ data }: DashboardHeaderProps) {
  const { user } = useAuth();
  const { t } = useTranslation();

  const connectedServices = data?.length || 0;
  const totalServices = Object.keys(ServiceType).length;

  return (
    <div className="border-b bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              {t("dashboard.header")}
            </h1>
            <p className="text-muted-foreground mt-2">
              {t("dashboard.welcome", { name: user?.name || "User" })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold">
                {connectedServices}/{totalServices}
              </div>
              <div className="text-sm text-muted-foreground">
                {t("dashboard.connectedServices")}
              </div>
            </div>
            <Activity className="h-8 w-8 text-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardHeader;
