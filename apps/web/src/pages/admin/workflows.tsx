import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminService } from "@/services/adminService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, ArrowLeft, Power, PowerOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import toast from "react-hot-toast";

function AdminWorkflows() {
  const queryClient = useQueryClient();
  const [deleteWorkflowId, setDeleteWorkflowId] = useState<string | null>(null);

  const { data: workflows, isLoading } = useQuery({
    queryKey: ["admin-workflows"],
    queryFn: () => adminService.getAllWorkflows(),
  });

  const deleteWorkflowMutation = useMutation({
    mutationFn: (workflowId: string) => adminService.deleteWorkflow(workflowId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-workflows"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
      toast.success("Workflow deleted successfully");
      setDeleteWorkflowId(null);
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Failed to delete workflow");
    },
  });

  const toggleWorkflowMutation = useMutation({
    mutationFn: ({
      workflowId,
      isActive,
    }: {
      workflowId: string;
      isActive: boolean;
    }) => adminService.toggleWorkflow(workflowId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-workflows"] });
      queryClient.invalidateQueries({ queryKey: ["admin-statistics"] });
      toast.success("Workflow status updated");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Failed to update workflow");
    },
  });

  const handleDeleteClick = (workflowId: string) => {
    setDeleteWorkflowId(workflowId);
  };

  const handleConfirmDelete = () => {
    if (deleteWorkflowId) {
      deleteWorkflowMutation.mutate(deleteWorkflowId);
    }
  };

  const handleToggleWorkflow = (workflowId: string, currentStatus: boolean) => {
    toggleWorkflowMutation.mutate({
      workflowId,
      isActive: !currentStatus,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading workflows...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center gap-4">
            <Link to="/admin/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold">Workflow Management</h1>
              <p className="text-muted-foreground mt-2">
                Manage all user workflows
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle>All Workflows ({workflows?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Owner Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Nodes</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workflows?.map((workflow) => (
                    <TableRow key={workflow._id.toString()}>
                      <TableCell className="font-medium">
                        {workflow.name || "Untitled Workflow"}
                      </TableCell>
                      <TableCell>{workflow.email}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            workflow.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {workflow.isActive ? "Active" : "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell>{workflow.nodes?.length || 0}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={workflow.isActive ? "outline" : "default"}
                            onClick={() =>
                              handleToggleWorkflow(
                                workflow._id.toString(),
                                workflow.isActive
                              )
                            }
                          >
                            {workflow.isActive ? (
                              <>
                                <PowerOff className="h-4 w-4 mr-1" />
                                Disable
                              </>
                            ) : (
                              <>
                                <Power className="h-4 w-4 mr-1" />
                                Enable
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              handleDeleteClick(workflow._id.toString())
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteWorkflowId !== null}
        onOpenChange={(open) => !open && setDeleteWorkflowId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              workflow and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default AdminWorkflows;
