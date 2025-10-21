import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog';
import { ServiceType, IAction, ActionType } from '~/types';
import { Settings, Zap, Lock } from 'lucide-react-native';
import { View, FlatList, ListRenderItem } from 'react-native';
import { Text } from '~/components/ui/text';
import { getServiceActions } from './const';
import { useTranslation } from 'react-i18next';
import { ServiceCardHeader } from './serviceCardHeader';
import { ScrollIndicator, useScrollIndicator } from '~/components/ui/scroll-indicator';
import { memo, useMemo, useCallback } from 'react';

interface ServiceActionDialogProps {
  type: string;
  serviceName: string;
}

// Memoized action item component for better performance
const ActionItem = memo(({ action, t }: { action: IAction; t: any }) => {
  const formattedTitle = useMemo(
    () => action.title.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
    [action.title]
  );

  return (
    <View className="mb-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
      {/* Action Header */}
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-1 flex-row items-center">
          <Zap className="mr-2 h-5 w-5 text-primary" />
          <Text className="flex-1 text-base font-semibold" numberOfLines={2}>
            {formattedTitle}
          </Text>
        </View>
        <View className="rounded-full bg-primary/10 px-3 py-1">
          <Text className="font-mono text-xs text-primary">{action.method}</Text>
        </View>
      </View>

      {/* Description */}
      <Text className="mb-3 text-sm text-muted-foreground">{action.description}</Text>

      {/* Action Details */}
      <View className="space-y-2">
        <View className="flex-row items-center">
          {action.type === ActionType.both ? (
            <>
              <Zap className="mr-2 h-4 w-4 text-green-500" />
              <Text className="text-sm text-green-600">
                {t('dashboard.card.service.actionType.both')}
              </Text>
            </>
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4 text-gray-500" />
              <Text className="text-sm text-gray-500">
                {t('dashboard.card.service.actionType.reaction')}
              </Text>
            </>
          )}
        </View>
      </View>
    </View>
  );
});

ActionItem.displayName = 'ActionItem';

// Empty state component
const EmptyState = memo(({ serviceName, t }: { serviceName: string; t: any }) => (
  <View className="items-center py-12">
    <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
      <Settings className="h-10 w-10 text-muted-foreground" />
    </View>
    <Text className="mb-2 text-center text-xl font-semibold">
      {t('dashboard.card.service.actionsUnavailable.noActions')}
    </Text>
    <Text className="px-4 text-center text-muted-foreground">
      {t('dashboard.card.service.actionsUnavailable.moreInfo', {
        serviceName: serviceName,
      })}
    </Text>
  </View>
));

EmptyState.displayName = 'EmptyState';

function ServiceActionDialog({ type, serviceName }: ServiceActionDialogProps) {
  const { t } = useTranslation();
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

  // Memoize the actions list to prevent unnecessary recalculations
  const actions = useMemo(() => getServiceActions(type as ServiceType), [type]);

  // Key extractor for FlatList optimization
  const keyExtractor = useCallback(
    (item: IAction, index: number) => `${item.title}-${item.method}-${index}`,
    []
  );

  // Render item for FlatList
  const renderItem: ListRenderItem<IAction> = useCallback(
    ({ item }) => <ActionItem action={item} t={t} />,
    [t]
  );

  // Empty list component
  const ListEmptyComponent = useCallback(
    () => <EmptyState serviceName={serviceName} t={t} />,
    [serviceName, t]
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Settings className="h-4 w-4" />
          <Text>{t('dashboard.card.service.configure')}</Text>
        </Button>
      </DialogTrigger>
      <DialogContent className="mx-4 max-w-full">
        <DialogHeader>
          <DialogTitle className="w-full">
            <ServiceCardHeader
              isConnected={true}
              type={type as ServiceType}
              serviceName={serviceName}
            />
          </DialogTitle>
          <DialogDescription>
            <Text className="text-sm text-muted-foreground">
              {t('dashboard.card.service.configureDescription', { serviceName: serviceName })}
            </Text>
          </DialogDescription>
        </DialogHeader>
        <FlatList
          data={actions}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ListEmptyComponent={ListEmptyComponent}
          className="mt-4"
          showsVerticalScrollIndicator={true}
          onContentSizeChange={onContentSizeChange}
          onLayout={onLayout}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={5}
          initialNumToRender={10}
          updateCellsBatchingPeriod={50}
        />
        <ScrollIndicator isScrollable={isScrollable} />
      </DialogContent>
    </Dialog>
  );
}

export default ServiceActionDialog;
