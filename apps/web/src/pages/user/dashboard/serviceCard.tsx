import { Card, CardContent } from "@/components/ui/card";
import { IAreaService } from "@repo/types";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import ServiceCardHeader from "./serviceCardHeader";
import ServiceActionDialog from "./serviceActionDialog";
import ServiceDeleteDialog from "./serviceDeleteDialog";
import { fetchJSON, Methods } from "@/services/fetch";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

interface ServiceCardProps {
  data: IAreaService[] | undefined;
  type: string;
  isConnected: boolean | undefined;
  serviceName: string;
}

function ServiceCard({
  data,
  type,
  isConnected,
  serviceName,
}: ServiceCardProps) {
  const { t } = useTranslation();
  return (
    <Card
      className={`relative transition-all duration-200 hover:shadow-md ${
        isConnected
          ? "border-primary/20 bg-primary/5"
          : "border-border hover:border-primary/50"
      }`}
    >
      <CardContent className="p-6">
        <ServiceCardHeader
          type={type}
          isConnected={isConnected}
          serviceName={serviceName}
        />
        <div className="flex gap-2">
          {isConnected ? (
            <>
              <ServiceActionDialog type={type} serviceName={serviceName} />
              <ServiceDeleteDialog
                data={data}
                type={type}
                serviceName={serviceName}
              />
            </>
          ) : (
            <Button
              className="w-full"
              size="sm"
              onClick={async () => {
                try {
                  const resp = await fetchJSON({
                    method: Methods.POST,
                    path: "/services/" + type + "/url",
                    body: {
                      redirect_uri:
                        `${process.env.WEB_URL}/services/{provider}/callback`.replace(
                          "{provider}",
                          type
                        ),
                    },
                    token: "",
                  });
                  const { url } = resp;
                  window.open(url, "_blank");
                } catch (error) {
                  toast.error(
                    "Failed to connect service:" + (error as Error).message
                  );
                }
              }}
            >
              <Plus className="h-4 w-4" />
              {t("dashboard.card.service.connect")}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default ServiceCard;
