import { Key, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Settings, Zap } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { getFlows, createFlow, deleteFlow } from "@/services/flows/flows";
import { useNavigate } from "react-router-dom";
import FlowCard from "./FlowCard";
import { IFlow } from "@repo/types";

export default function FlowsPanel() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: flows,
    isLoading,
    isError,
  } = useQuery({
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
      toast.success(t("flows.toast.created") || "Flow created");
    },
    onError: () =>
      toast.error(t("flows.toast.createError") || "Failed to create flow"),
  });

  const deleteFlowMutation = useMutation({
    mutationFn: (id: string) => deleteFlow(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
      toast.success(t("flows.toast.deleted") || "Flow deleted");
    },
    onError: () =>
      toast.error(t("flows.toast.deleteError") || "Failed to delete flow"),
  });

  const handleCreateFlow = () => {
    const name = flowName.trim();
    if (!name) {
      toast.error(t("flows.toast.noName") || "Please enter a flow name");
      return;
    }
    createFlowMutation.mutate(name);
  };

  const goToFlow = (id: string) => navigate(`/workflow?id=${id}`);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="pb-6">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Settings className="h-6 w-6" />
              {t("flows.card.title") || "Create a workflow"}
            </CardTitle>
            <CardDescription className="text-base mt-2">
              {t("flows.card.description") || "Create and manage your flows"}
            </CardDescription>
          </div>

          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <div className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow-sm hover:bg-primary/90 cursor-pointer select-none">
                <Plus className="h-4 w-4 mr-2 mt-8" />
                {t("flows.button.new") || "New Flow"}
              </div>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {t("flows.dialog.title") || "Create a new flow"}
                </DialogTitle>
                <DialogDescription>
                  {t("flows.dialog.subtitle") || "Pick a name for your flow"}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="flowName">
                    {t("flows.dialog.label") || "Flow name"}
                  </Label>
                  <Input
                    id="flowName"
                    placeholder={
                      t("flows.dialog.placeholder") ||
                      "ex: Send mail every 10 seconds"
                    }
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
                    {t("common.cancel") || "Cancel"}
                  </Button>
                  <Button
                    onClick={handleCreateFlow}
                    disabled={createFlowMutation.isPending}
                  >
                    {createFlowMutation.isPending
                      ? t("common.creating") || "Creating..."
                      : t("common.create") || "Create"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading && (
          <div className="text-center py-12 text-muted-foreground">
            {t("common.loading") || "Loading..."}
          </div>
        )}
        {isError && (
          <div className="text-center py-12 text-destructive">
            {t("common.error") || "Something went wrong."}
          </div>
        )}
        {(!flows || flows.length === 0) && !isLoading && !isError && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Zap className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-1">
              {t("flows.empty.title") || "No flows yet"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t("flows.empty.subtitle") ||
                "Create your first automation by clicking “New Flow”."}
            </p>
          </div>
        )}

        {flows && flows.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {flows.map((flow: IFlow) => (
              <FlowCard
                key={flow._id as unknown as Key}
                name={flow.name}
                nodesCount={flow.nodes?.length || 0}
                edgesCount={flow.edges?.length || 0}
                onClick={() => goToFlow(flow._id.toString())}
                onDelete={() => deleteFlowMutation.mutate(flow._id.toString())}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
