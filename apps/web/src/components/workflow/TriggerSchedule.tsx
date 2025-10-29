import { INodeExecutionError, IntervalType } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cronServices } from "@/services/nodes/cron";
import { Input } from "@/components/ui/input";

export function TriggerSchedule({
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
  const [intervalType, setIntervalType] = useState<IntervalType>(
    IntervalType.minutes
  );
  const [intervalValue, setIntervalValue] = useState<number>(5);
  const [cronExpression, setCronExpression] = useState<string>("*/5 * * * *");

  const handleSave = async () => {
    await cronServices.updateCronNode(props.data.nodeId!, {
      value: intervalValue,
      interval: intervalType,
      cronExpression,
    });
  };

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

  useEffect(() => {
    cronServices.getCronNode(props.data.nodeId!).then((res) => {
      if (!res.cronConfig) return;
      setCronExpression(res.cronConfig.cronExpression || "*/5 * * * *");
      setIntervalValue(res.cronConfig.value || 5);
      setIntervalType(res.cronConfig.interval || IntervalType.minutes);
    });
  }, [gitlabServices]);

  if (!action) {
    return <></>;
  }

  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        //backgroundColor="bg-orange-50"
        borderColor="border-yellow-500"
        hoverTextColor="hover:text-yellow-500"
        subtitle={`Runs every ${intervalValue} ${intervalType}
        `}
        savingFunction={handleSave}
      >
        <div className="grid gap-2">
          <Label htmlFor="interval-type" className="text-sm font-medium">
            Time Interval
          </Label>
          <Select
            value={intervalType}
            onValueChange={(value: IntervalType) => handleIntervalChange(value)}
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
        <div className="grid gap-2">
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
        <div className="grid gap-2">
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
      </AreaNode>
    </>
  );
}

export default TriggerSchedule;
