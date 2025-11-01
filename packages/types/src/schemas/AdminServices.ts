export interface IAdminStatistics {
  totalUsers: number;
  totalWorkflows: number;
  activeWorkflows: number;
  inactiveWorkflows: number;
  usersByRole: {
    admin: number;
    premium: number;
    basic: number;
  };
}

export interface IAdminResponse<T> {
  status: string;
  count?: number;
  data: T;
  message?: string;
}
