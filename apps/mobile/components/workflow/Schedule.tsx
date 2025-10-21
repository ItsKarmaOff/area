import { DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { FocusInput } from '~/components/ui/focus-input';
import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getNodeCron, updateNodeCronValue } from '@/services/triggers/cron';
import { ICronConfig, IntervalType } from '@/types';
import { View, Text, ScrollView } from 'react-native';
import { ScrollIndicator, useScrollIndicator } from '../ui/scroll-indicator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';

export function ScheduleNode({ data }: { data: { nodeId: string } }) {
  const queryClient = useQueryClient();
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

  const { data: nodeCron } = useQuery({
    queryKey: ['nodeCron', data.nodeId],
    queryFn: async () => {
      return await getNodeCron(data.nodeId);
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
    mutationKey: ['updateCron', data.nodeId],
    mutationFn: async (updateCronValue: { cronId: string; body: ICronConfig }) =>
      await updateNodeCronValue(updateCronValue),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['nodeCron', data.nodeId] });
    },
  });

  const handleSubmit = () => {
    const config: ICronConfig = {
      value: intervalValue,
      interval: intervalType,
      cronExpression,
    };
    mutationUpdateCronValue.mutate({
      cronId: data.nodeId,
      body: config,
    });
  };

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        onContentSizeChange={onContentSizeChange}
        onLayout={onLayout}>
        <View>
          <DialogDescription>Configure when this task should run automatically</DialogDescription>

          <View className="grid gap-6 py-4">
            <View className="grid gap-3">
              <Label htmlFor="interval-type" className="text-sm font-medium">
                Time Interval
              </Label>
              <Select
                value={{
                  value: intervalType,
                  label: intervalType.charAt(0).toUpperCase() + intervalType.slice(1),
                }}
                onValueChange={(option) =>
                  option && handleIntervalChange(option.value as IntervalType)
                }>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select time interval" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="seconds" label="Seconds">
                    Seconds
                  </SelectItem>
                  <SelectItem value="minutes" label="Minutes">
                    Minutes
                  </SelectItem>
                  <SelectItem value="hours" label="Hours">
                    Hours
                  </SelectItem>
                  <SelectItem value="days" label="Days">
                    Days
                  </SelectItem>
                  <SelectItem value="weeks" label="Weeks">
                    Weeks
                  </SelectItem>
                  <SelectItem value="months" label="Months">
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
              <FocusInput
                label={`Every ${intervalValue} ${intervalType}`}
                value={intervalValue.toString()}
                onChange={(text) => handleValueChange(Number(text) || 1)}
                placeholder="Enter number"
                keyboardType="numeric"
                helperText={`This task will run every ${intervalValue} ${intervalType}`}
              />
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

          <View className="mt-4 flex justify-end gap-2">
            <Button onPress={handleSubmit} className="bg-blue-600">
              <Calendar className="mr-2 h-4 w-4" />
              <Text>Create Schedule</Text>
            </Button>
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}
