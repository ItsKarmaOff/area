import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { Dialog, DialogContent, DialogTrigger } from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { DialogHeader } from "../ui/dialog";
import { Handle, Position } from "@xyflow/react";

function NewOutlookMailReceived() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user?._id.toString() || ""),
  });

  return (
    <div>
      <Dialog>
        <div className="border-1 border-black p-2">
          <DialogTrigger>Outlook mail received</DialogTrigger>
          <Handle type="source" position={Position.Right} />
          <Handle type="target" position={Position.Bottom} />
        </div>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Outlook - mail received</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default NewOutlookMailReceived
