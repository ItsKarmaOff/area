import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '~/components/ui/alert-dialog';
import { Button } from '~/components/ui/button';
import { areaServices } from '~/services/areaService';
import { IAreaService, ServiceType } from '@repo/types';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react-native';
import { View } from 'react-native';
import { Text } from '~/components/ui/text';
import { useTranslation } from 'react-i18next';
import { toast } from '@backpackapp-io/react-native-toast';

interface ServiceDeleteDialogProps {
  data: IAreaService[] | undefined;
  type: string;
  serviceName: string;
}

function ServiceDeleteDialog({ data, type, serviceName }: ServiceDeleteDialogProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: areaServices.deleteServiceById,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['services'] });
      toast.success('Successfully removed!');
    },
  });
  return (
    <View>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" size="sm">
            <Trash2 className="h-4 w-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <Text>{t('dashboard.card.service.delete.title', { serviceName })}</Text>
            </AlertDialogTitle>
            <AlertDialogDescription>
              <Text>{t('dashboard.card.service.delete.description', { serviceName })}</Text>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>{t('dashboard.card.service.delete.cancel')}</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onPress={() => {
                const service = data?.find((s) => s.type === (type as ServiceType));
                if (service) mutation.mutate(service._id.toString());
              }}>
              <Text>{t('dashboard.card.service.delete.confirm')}</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}

export default ServiceDeleteDialog;
