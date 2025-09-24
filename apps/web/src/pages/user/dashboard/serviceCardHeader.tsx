import { ServiceType } from "@repo/types";
import { ServiceLogo } from "./const";
import { useTranslation } from "react-i18next";

interface ServiceCardHeaderProps {
  isConnected: boolean | undefined;
  type: string;
  serviceName: string;
}

function ServiceCardHeader({
  isConnected,
  type,
  serviceName,
}: ServiceCardHeaderProps) {
  const { t } = useTranslation();
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg ${
              isConnected ? "bg-primary/10" : "bg-muted"
            }`}
          >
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
              {isConnected
                ? t("dashboard.card.service.connected")
                : t("dashboard.card.service.disconnected")}
            </p>
          </div>
        </div>
        {isConnected && (
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
        )}
      </div>
    </div>
  );
}

export default ServiceCardHeader;
