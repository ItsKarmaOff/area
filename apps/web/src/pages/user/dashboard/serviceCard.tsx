import { Card, CardContent } from "@/components/ui/card";
import { IAreaService } from "@repo/types";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import ServiceCardHeader from "./serviceCardHeader";
import ServiceActionDialog from "./serviceActionDialog";
import ServiceDeleteDialog from "./serviceDeleteDialog";
import { getOAuthUrl } from "./const";

interface ServiceCardProps {
  data: IAreaService[] | undefined,
  type: string,
  isConnected: boolean | undefined,
  serviceName: string
}

function ServiceCard({ data, type, isConnected, serviceName }: ServiceCardProps) {
  return (
    <Card className={`relative transition-all duration-200 hover:shadow-md ${isConnected
      ? 'border-primary/20 bg-primary/5'
      : 'border-border hover:border-primary/50'
      }`}>
      <CardContent className="p-6">
        <ServiceCardHeader type={type} isConnected={isConnected} serviceName={serviceName} />
        <div className="flex gap-2">
          {isConnected ? (
            <>
              <ServiceActionDialog
                type={type}
                serviceName={serviceName}
              />
              <ServiceDeleteDialog
                data={data}
                type={type}
                serviceName={serviceName}
              />
            </>
          ) : (
            <Button className="w-full" size="sm" onClick={() => {
              window.open(getOAuthUrl(type), "_self");
              // window.location.href = getOAuthUrl(type);
            }}>
              <Plus className="h-4 w-4" />
              Connect
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default ServiceCard
