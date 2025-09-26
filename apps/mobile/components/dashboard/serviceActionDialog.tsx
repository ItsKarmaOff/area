import { Button } from '~/components/ui/button'
import { Card } from '~/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '~/components/ui/dialog'
import { ServiceType, IAction } from '@repo/types'
import { Settings, Zap, Globe, Lock } from 'lucide-react-native'
import { View, ScrollView } from 'react-native'
import { Text } from '~/components/ui/text'
import { ServiceLogo, getServiceActions, getMethodIcon } from './const'
import { useTranslation } from 'react-i18next'
import ServiceIcon from './serviceIcon'

interface ServiceActionDialogProps {
  type: string,
  serviceName: string,
}


function ServiceActionDialog({ type, serviceName }: ServiceActionDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Settings className="h-4 w-4" />
          <Text>{t('dashboard.card.service.configure')}</Text>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-full max-h-[90vh] mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 mb-2">
            <ServiceIcon
              type={type as ServiceType}
              isConnected={true}
              serviceName={serviceName}
            />
            <Text className="text-lg font-semibold">{serviceName} Actions</Text>
          </DialogTitle>
          <DialogDescription>
            <Text className="text-sm text-muted-foreground">
              {t('dashboard.card.service.configureDescription', { serviceName: serviceName })}
            </Text>
          </DialogDescription>
        </DialogHeader>
        <ScrollView
          className="max-h-[60vh] mt-4"
          showsVerticalScrollIndicator={false}
        >
          {getServiceActions(type as ServiceType).length > 0 ? (
            <View className="space-y-3">
              {getServiceActions(type as ServiceType).map((action: IAction, index: number) => (
                <View
                  key={`${action.name}-${index}`}
                  className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700"
                >
                  {/* Action Header */}
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-row items-center flex-1">
                      <Zap className="h-5 w-5 text-primary mr-2" />
                      <Text className="font-semibold text-base flex-1" numberOfLines={2}>
                        {action.name.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                      </Text>
                    </View>
                    <View className="bg-primary/10 px-3 py-1 rounded-full">
                      <Text className="text-xs font-mono text-primary">
                        {action.method}
                      </Text>
                    </View>
                  </View>

                  {/* Description */}
                  <Text className="text-sm text-muted-foreground mb-3">
                    {action.description}
                  </Text>

                  {/* Action Details */}
                  <View className="space-y-2">
                    <View className="flex-row items-center">
                      <Globe className="h-4 w-4 text-muted-foreground mr-2" />
                      <Text className="text-xs font-mono bg-white dark:bg-gray-900 px-2 py-1 rounded flex-1" numberOfLines={1}>
                        {action.endpoint}
                      </Text>
                    </View>

                    <View className="flex-row items-center">
                      {action.canBeTriggered ? (
                        <>
                          <Zap className="h-4 w-4 text-green-500 mr-2" />
                          <Text className="text-sm text-green-600">{t('dashboard.card.service.actionType.both')}</Text>
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4 text-gray-500 mr-2" />
                          <Text className="text-sm text-gray-500">{t('dashboard.card.service.actionType.reaction')}</Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View className="items-center py-12">
              <View className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full items-center justify-center mb-4">
                <Settings className="h-10 w-10 text-muted-foreground" />
              </View>
              <Text className="text-xl font-semibold mb-2 text-center">
                {t('dashboard.card.service.actionsUnavailable.noActions')}
              </Text>
              <Text className="text-muted-foreground text-center px-4">
                {t('dashboard.card.service.actionsUnavailable.moreInfo', { serviceName: serviceName })}
              </Text>
            </View>
          )}
        </ScrollView>
      </DialogContent>
    </Dialog>
  )
}

export default ServiceActionDialog
