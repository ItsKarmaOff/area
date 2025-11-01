import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import { googleServices } from "@/services/nodes/google";
import { Input } from "../ui/input";
import { Textarea } from "@/components/ui/textarea";

export function SendGoogleEmail({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    flowId?: string;
    nodeId: string;
    type: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const action = actions.find((act) => act.id === props.data.type);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSave = async () => {
    if (!to) {
      throw new Error("please enter a recipient email.");
    }
    if (!subject) {
      throw new Error("please enter an email subject.");
    }
    if (!message) {
      throw new Error("please enter an email message.");
    }
    await googleServices.updateGoogleNode(props.data.nodeId!, {
      to,
      subject,
      message,
    });
  };

  useEffect(() => {
    googleServices.getGoogleNode(props.data.nodeId!).then((res) => {
      setTo(res.to || "");
      setSubject(res.subject || "");
      setMessage(res.message || "");
    });
  }, [googleServices]);

  if (!action) {
    return <></>;
  }

  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        borderColor="border-red-500"
        hoverTextColor="hover:text-red-500"
        subtitle={`To: ${to || "not set"}
          Subject: ${subject || "not set"}
        `}
        savingFunction={handleSave}
      >
        <div className="grid gap-2">
          <Label htmlFor="to-email" className="text-sm font-medium">
            To
          </Label>
          <Input
            id="to-email"
            name="to"
            type="email"
            placeholder="recipient@example.com"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="subject" className="text-sm font-medium">
            Subject
          </Label>
          <Input
            id="subject"
            name="subject"
            type="text"
            placeholder="Enter subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="message" className="text-sm font-medium">
            Message
          </Label>
          <Textarea
            id="message"
            name="message"
            className="min-h-[120px]"
            placeholder="Type your message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
      </AreaNode>
    </>
  );
}

export default SendGoogleEmail;
