import { FlowType, HttpMethod, IAction, ServiceType, ActionType } from '~/types';
import { Mail } from 'lucide-react';

export const googleActions: IAction[] = [
  {
    service: ServiceType.google,
    id: FlowType.sendGoogle,
    title: 'GMAIL - Send Email',
    description: 'send mail with gmail',
    method: HttpMethod.POST,
    icon: Mail,
    type: ActionType.reaction,
  },
];

export const microsoftActions: IAction[] = [
  {
    service: ServiceType.microsoft,
    id: FlowType.newOutlookMail,
    title: 'OUTLOOK - New email received',
    description: 'triggered when new email is received',
    method: HttpMethod.POST,
    icon: Mail,
    type: ActionType.action,
  },
];

export const actions: IAction[] = [...googleActions, ...microsoftActions];
