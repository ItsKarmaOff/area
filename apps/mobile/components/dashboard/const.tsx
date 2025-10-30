import Area from '~/assets/area.svg';
import Google from '~/assets/google.svg';
import X from '~/assets/x.svg';
import Discord from '~/assets/discord.svg';
import Microsoft from '~/assets/microsoft.svg';
import Linkedin from '~/assets/linkedin.svg';
import Github from '~/assets/github.svg';
import Gitlab from '~/assets/gitlab.svg';
import Spotify from '~/assets/spotify.svg';
import { HttpMethod, IAction, ServiceType } from '~/types';

import { Plus, Trash2, Settings, Globe } from 'lucide-react-native';
import { actions } from '~/actions/actions';

export const ServiceLogo: Record<ServiceType, React.ComponentType<any>> = {
  area: Area,
  google: Google,
  x: X,
  discord: Discord,
  microsoft: Microsoft,
  linkedin: Linkedin,
  github: Github,
  gitlab: Gitlab,
  spotify: Spotify,
};

export const getMethodIcon = (method: HttpMethod) => {
  switch (method) {
    case HttpMethod.GET:
      return <Globe className="h-4 w-4 text-blue-500" />;
    case HttpMethod.POST:
      return <Plus className="h-4 w-4 text-green-500" />;
    case HttpMethod.PUT:
      return <Settings className="h-4 w-4 text-yellow-500" />;
    case HttpMethod.DELETE:
      return <Trash2 className="h-4 w-4 text-red-500" />;
    default:
      return <Globe className="h-4 w-4 text-gray-500" />;
  }
};

export const getServiceActions = (serviceType: ServiceType): IAction[] => {
  return actions.filter((action: IAction) => action.service === serviceType);
};
