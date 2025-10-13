import { Handle, Position } from '@xyflow/react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useEffect, useState } from 'react';
import { Clock, Calendar, Timer } from 'lucide-react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getNodeCron, updateNodeCronValue } from '@/services/triggers/cron';
import { ICronConfig, IntervalType } from '@/types';
import { View, Text } from 'react-native';

export function ScheduleNode({
  ...props
}: React.ComponentProps<'div'> & { data: { nodeId: string } }) {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);

  const queryClient = useQueryClient();

  const { data: nodeCron } = useQuery({
    queryKey: ['nodeCron', props.data.nodeId],
    queryFn: async () => {
      return await getNodeCron(props.data.nodeId);
    },
  });

  const [intervalType, setIntervalType] = useState<IntervalType>(IntervalType.minutes);
  const [intervalValue, setIntervalValue] = useState<number>(5);
  const [cronExpression, setCronExpression] = useState<string>('*/5 * * * *');

  useEffect(() => {
    if (!nodeCron || !nodeCron.cronConfig) return;
    setCronExpression(nodeCron.cronConfig.cronExpression);
    setIntervalValue(nodeCron.cronConfig.value);
    setIntervalType(nodeCron.cronConfig.interval);
  }, [nodeCron]);

  const generateCronExpression = (value: number, interval: IntervalType): string => {
    switch (interval) {
      case 'seconds':
        return `*/${value} * * * * *`;
      case 'minutes':
        return `*/${value} * * * *`;
      case 'hours':
        return `0 */${value} * * *`;
      case 'days':
        return `0 0 */${value} * *`;
      case 'weeks':
        return `0 0 * * ${value === 1 ? '0' : `*/${value * 7}`}`;
      case 'months':
        return `0 0 1 */${value} *`;
      default:
        return '*/5 * * * *';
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

  /*   const getInputConstraints = (interval: IntervalType) => {
    switch (interval) {
      case 'seconds':
        return { min: 1, max: 59, step: 1 };
      case 'minutes':
        return { min: 1, max: 59, step: 1 };
      case 'hours':
        return { min: 1, max: 23, step: 1 };
      case 'days':
        return { min: 1, max: 30, step: 1 };
      case 'weeks':
        return { min: 1, max: 52, step: 1 };
      case 'months':
        return { min: 1, max: 12, step: 1 };
      default:
        return { min: 1, max: 59, step: 1 };
    }
  }; */

  /* const constraints = getInputConstraints(intervalType); */

  const mutationUpdateCronValue = useMutation({
    mutationKey: ['updateCron', props.data.nodeId],
    mutationFn: async (updateCronValue: { cronId: string; body: ICronConfig }) =>
      await updateNodeCronValue(updateCronValue),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['nodeCron', props.data.nodeId] });
      setIsDialogOpen(false);
    },
  });

  const handleSubmit = () => {
    const config: ICronConfig = {
      value: intervalValue,
      interval: intervalType,
      cronExpression,
    };
    mutationUpdateCronValue.mutate({
      cronId: props.data.nodeId,
      body: config,
    });
  };
  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <View className="rounded-lg border border-gray-300 bg-white p-4 shadow-sm transition-shadow">
          <View className="mb-2 flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <DialogTrigger className="text-sm font-medium text-gray-700">
              Schedule Task
            </DialogTrigger>
          </View>
          {cronExpression && (
            <Text className="rounded bg-gray-50 px-2 py-1 font-mono text-xs text-gray-500">
              Every {intervalValue} {intervalType}
            </Text>
          )}
          <Handle type="source" position={Position.Right} className="h-3 w-3 bg-blue-500" />
        </View>

        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-blue-600" />
              Create a Schedule
            </DialogTitle>
            <DialogDescription>Configure when this task should run automatically</DialogDescription>
          </DialogHeader>

          <View className="grid gap-6 py-4">
            <View className="grid gap-3">
              <Label htmlFor="interval-type" className="text-sm font-medium">
                Time Interval
              </Label>
              <Select
                value={{ value: intervalType, label: intervalType }}
                onValueChange={(option) =>
                  option && handleIntervalChange(option.value as IntervalType)
                }>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select interval type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="seconds" label={'Seconds'}>
                    Seconds
                  </SelectItem>
                  <SelectItem value="minutes" label={'Minutes'}>
                    Minutes
                  </SelectItem>
                  <SelectItem value="hours" label={'Hours'}>
                    Hours
                  </SelectItem>
                  <SelectItem value="days" label={'Days'}>
                    Days
                  </SelectItem>
                  <SelectItem value="weeks" label={'Weeks'}>
                    Weeks
                  </SelectItem>
                  <SelectItem value="months" label={'Months'}>
                    Months
                  </SelectItem>
                </SelectContent>
              </Select>
            </View>

            {/* Interval Value Input */}
            <View className="grid gap-3">
              <Label htmlFor="interval-value" className="text-sm font-medium">
                Every {intervalValue} {intervalType}
              </Label>
              <View className="relative">
                <Input
                  id="interval-value"
                  keyboardType="numeric"
                  value={intervalValue.toString()}
                  onChangeText={(text) => handleValueChange(Number(text) || 1)}
                  className="text-center text-lg font-semibold"
                  placeholder="Enter number"
                />
                <View className="absolute inset-y-0 right-3 flex items-center text-sm text-gray-500">
                  <Text>{intervalType}</Text>
                </View>
              </View>
            </View>

            {/* Cron Expression Preview */}
            <View className="grid gap-3">
              <Label className="text-sm font-medium">Cron Expression</Label>
              <View className="rounded-lg border bg-gray-50 p-3">
                <Text className="font-mono text-sm text-gray-800">{cronExpression}</Text>
                <Text className="mt-1 text-xs text-gray-500">
                  This task will run every {intervalValue} {intervalType}
                </Text>
              </View>
            </View>
          </View>

          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>

            <Button onPress={handleSubmit} className="bg-blue-600">
              <Calendar className="mr-2 h-4 w-4" />
              Create Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
