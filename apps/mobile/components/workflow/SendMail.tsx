import { Handle, Position } from "@xyflow/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "../ui/input";
import { View } from 'react-native';

// eslint-disable-next-line no-empty-pattern
export function SendEmail({}: React.ComponentProps<"div"> & {
  data: { nodeId: string };
}) {
  return (
    <>
      <Dialog>
        <View className="border-1 border-black p-2">
          <DialogTrigger>Send a mail</DialogTrigger>
          <Handle type="source" position={Position.Right} />
          <Handle type="target" position={Position.Bottom} />
        </View>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Send a mail</DialogTitle>
          </DialogHeader>
          <Label htmlFor="to-email">To</Label>
          <Input
            id="to-email"
            keyboardType="email-address"
            placeholder="recipient@example.com"
          />
          <View className="grid gap-3">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              placeholder="Enter subject"
            />
          </View>
          <View className="grid gap-3">
            <Label htmlFor="body">Body</Label>
            <Input
              id="body"
              className="border rounded p-2 w-full min-h-[100px]"
              placeholder="Type your message here..."
              multiline
              textAlignVertical="top"
            />
          </View>
        </DialogContent>
      </Dialog>
    </>
  );
}
