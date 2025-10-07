import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ServiceType, IAction, ActionType } from "@repo/types";
import { Settings, Zap, Globe, Lock } from "lucide-react";
import { ServiceLogo, getServiceActions, getMethodIcon } from "./const";
import { useTranslation } from "react-i18next";

interface ServiceActionDialogProps {
  type: string;
  serviceName: string;
}

function ServiceActionDialog({ type, serviceName }: ServiceActionDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Settings className="h-4 w-4" />
          {t("dashboard.card.service.configure")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {ServiceLogo[type as ServiceType] !== "undefined" ? (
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
            {t("dashboard.card.service.configureDescription", {
              serviceName: serviceName,
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-6">
          {getServiceActions(type as ServiceType).length > 0 ? (
            <div className="space-y-4">
              {getServiceActions(type as ServiceType).map(
                (action: IAction, index: number) => (
                  <Card key={`${action.title}-${index}`} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Zap className="h-4 w-4 text-primary" />
                          <h4 className="font-semibold">{action.title}</h4>
                          <div className="flex items-center gap-1">
                            {getMethodIcon(action.method)}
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
                            {action.type == ActionType.reaction && (
                              <>
                                <Zap className="h-3 w-3 text-green-500" />
                                <span className="text-green-600">
                                  {t(
                                    "dashboard.card.service.actionType.reaction"
                                  )}
                                </span>
                              </>
                            )}
                            {action.type == ActionType.action && (
                              <>
                                <Zap className="h-3 w-3 text-blue-500" />
                                <span className="text-blue-600">
                                  {t(
                                    "dashboard.card.service.actionType.action"
                                  )}
                                </span>
                              </>
                            )}
                            {action.type == ActionType.both && (
                              <>
                                <Lock className="h-3 w-3 text-gray-500" />
                                <span className="text-gray-500">
                                  {t("dashboard.card.service.actionType.both")}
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
                {t("dashboard.card.service.actionsUnavailable.noActions")}
              </h3>
              <p className="text-muted-foreground text-sm">
                {t("dashboard.card.service.actionsUnavailable.moreInfo", {
                  serviceName: serviceName,
                })}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ServiceActionDialog;
