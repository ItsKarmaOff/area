import { Handle, Position } from "@xyflow/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Label } from "@radix-ui/react-label";
import { Input } from "../ui/input";
import { DialogClose } from "@radix-ui/react-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { Clock, Calendar, Timer } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNodeCron, updateNodeCronValue } from "@/services/triggers/cron";
import { ICronConfig, IntervalType, INodeExecutionError } from "@repo/types";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

export function ScheduleNode({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    nodeId: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);

  const queryClient = useQueryClient();

  const { data: nodeCron } = useQuery({
    queryKey: ["nodeCron", props.data.nodeId],
    queryFn: async () => {
      return await getNodeCron(props.data.nodeId);
    },
  });

  const [intervalType, setIntervalType] = useState<IntervalType>(
    IntervalType.minutes
  );
  const [intervalValue, setIntervalValue] = useState<number>(5);
  const [cronExpression, setCronExpression] = useState<string>("*/5 * * * *");

  useEffect(() => {
    if (!nodeCron || !nodeCron.cronConfig) return;
    setCronExpression(nodeCron.cronConfig.cronExpression);
    setIntervalValue(nodeCron.cronConfig.value);
    setIntervalType(nodeCron.cronConfig.interval);
  }, [nodeCron]);

  const generateCronExpression = (
    value: number,
    interval: IntervalType
  ): string => {
    switch (interval) {
      case "seconds":
        return `*/${value} * * * * *`;
      case "minutes":
        return `*/${value} * * * *`;
      case "hours":
        return `0 */${value} * * *`;
      case "days":
        return `0 0 */${value} * *`;
      case "weeks":
        return `0 0 * * ${value === 1 ? "0" : `*/${value * 7}`}`;
      case "months":
        return `0 0 1 */${value} *`;
      default:
        return "*/5 * * * *";
    }
  };

  const handleIntervalChange = (newInterval: IntervalType) => {
    setIntervalType(newInterval);
    const newCron = generateCronExpression(intervalValue, newInterval);
    setCronExpression(newCron);
  };

  const handleValueChange = (newValue: number) => {
    if (newValue < 1) return;
    setIntervalValue(newValue);
    const newCron = generateCronExpression(newValue, intervalType);
    setCronExpression(newCron);
  };

  const getInputConstraints = (interval: IntervalType) => {
    switch (interval) {
      case "seconds":
        return { min: 1, max: 59, step: 1 };
      case "minutes":
        return { min: 1, max: 59, step: 1 };
      case "hours":
        return { min: 1, max: 23, step: 1 };
      case "days":
        return { min: 1, max: 30, step: 1 };
      case "weeks":
        return { min: 1, max: 52, step: 1 };
      case "months":
        return { min: 1, max: 12, step: 1 };
      default:
        return { min: 1, max: 59, step: 1 };
    }
  };

  const constraints = getInputConstraints(intervalType);

  const mutationUpdateCronValue = useMutation({
    mutationKey: ["updateCron", props.data.nodeId],
    mutationFn: async (updateCronValue: {
      cronId: string;
      body: ICronConfig;
    }) => await updateNodeCronValue(updateCronValue),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["nodeCron", props.data.nodeId],
      });
      setIsDialogOpen(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const config: ICronConfig = {
      value: intervalValue,
      interval: intervalType,
      cronExpression,
      triggeredAt: new Date().toISOString(),
    };
    mutationUpdateCronValue.mutate({
      cronId: props.data.nodeId,
      body: config,
    });
  };
  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <NodeErrorWrapper
          nodeId={props.data.nodeId}
          error={props.data.lastExecutionError}
          onErrorClick={props.data.onErrorClick}
        >
          <div className="border border-gray-300 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <DialogTrigger className="text-sm font-medium text-gray-700 hover:text-blue-600">
                Schedule Task
              </DialogTrigger>
            </div>
            {cronExpression && (
              <div className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded">
                Every {intervalValue} {intervalType}
              </div>
            )}
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-blue-500"
            />
          </div>
        </NodeErrorWrapper>

        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Timer className="w-5 h-5 text-blue-600" />
              Create a Schedule
            </DialogTitle>
            <DialogDescription>
              Configure when this task should run automatically
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            <div className="grid gap-3">
              <Label htmlFor="interval-type" className="text-sm font-medium">
                Time Interval
              </Label>
              <Select
                value={intervalType}
                onValueChange={(value: IntervalType) =>
                  handleIntervalChange(value)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select interval type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="seconds">Seconds</SelectItem>
                  <SelectItem value="minutes">Minutes</SelectItem>
                  <SelectItem value="hours">Hours</SelectItem>
                  <SelectItem value="days">Days</SelectItem>
                  <SelectItem value="weeks">Weeks</SelectItem>
                  <SelectItem value="months">Months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Interval Value Input */}
            <div className="grid gap-3">
              <Label htmlFor="interval-value" className="text-sm font-medium">
                Every {intervalValue} {intervalType}
              </Label>
              <div className="relative">
                <Input
                  id="interval-value"
                  name="intervalValue"
                  type="number"
                  min={constraints.min}
                  max={constraints.max}
                  step={constraints.step}
                  value={intervalValue}
                  onChange={(e) => handleValueChange(Number(e.target.value))}
                  className="text-center text-lg font-semibold"
                  placeholder="Enter number"
                />
                <div className="absolute inset-y-0 right-3 flex items-center text-sm text-gray-500">
                  {intervalType}
                </div>
              </div>
            </div>

            {/* Cron Expression Preview */}
            <div className="grid gap-3">
              <Label className="text-sm font-medium">Cron Expression</Label>
              <div className="p-3 bg-gray-50 rounded-lg border">
                <code className="text-sm font-mono text-gray-800">
                  {cronExpression}
                </code>
                <p className="text-xs text-gray-500 mt-1">
                  This task will run every {intervalValue} {intervalType}
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>

            <Button
              onClick={handleSubmit}
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Create Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
