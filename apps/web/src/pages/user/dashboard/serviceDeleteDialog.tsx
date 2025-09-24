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
import { Button } from "@/components/ui/button";
import { areaServices } from "@/services/areaService";
import { IAreaService, ServiceType } from "@repo/types";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";

interface ServiceDeleteDialogProps {
  data: IAreaService[] | undefined;
  type: string;
  serviceName: string;
}

function ServiceDeleteDialog({
  data,
  type,
  serviceName,
}: ServiceDeleteDialogProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: areaServices.deleteServiceById,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Successfully removed!");
    },
  });
  return (
    <div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" size="sm">
            <Trash2 className="h-4 w-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("dashboard.card.service.delete.title", { serviceName })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("dashboard.card.service.delete.description", { serviceName })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("dashboard.card.service.delete.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const service = data?.find(
                  (s) => s.type === (type as ServiceType)
                );
                if (service) mutation.mutate(service._id.toString());
              }}
            >
              {t("dashboard.card.service.delete.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default ServiceDeleteDialog;
