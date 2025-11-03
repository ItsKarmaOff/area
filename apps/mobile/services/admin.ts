import type { IAdminStatistics, IUser, IFlow, UserRole } from '~/types';
import { fetchJSON, Methods } from './fetch';

class AdminService {
  async getStatistics(): Promise<IAdminStatistics> {
    const response = await fetchJSON<any>({
      method: Methods.GET,
      path: '/admin/statistics',
    });
    return response.data;
  }

  async getAllUsers(): Promise<IUser[]> {
    const response = await fetchJSON<any>({
      method: Methods.GET,
      path: '/admin/users',
    });
    return response.data;
  }

  async getUserById(id: string): Promise<IUser> {
    const response = await fetchJSON<any>({
      method: Methods.GET,
      path: `/admin/users/${id}`,
    });
    return response.data;
  }

  async updateUser(id: string, updates: Partial<IUser>): Promise<IUser> {
    const response: any = await fetchJSON<Partial<IUser>>({
      method: Methods.PUT,
      path: `/admin/users/${id}`,
      body: updates,
    });
    return response.data;
  }

  async deleteUser(id: string): Promise<void> {
    await fetchJSON<any>({
      method: Methods.DELETE,
      path: `/admin/users/${id}`,
    });
  }

  async updateUserRole(id: string, role: UserRole): Promise<IUser> {
    const response: any = await fetchJSON<{ role: UserRole }>({
      method: Methods.PUT,
      path: `/admin/users/${id}/role`,
      body: { role },
    });
    return response.data;
  }

  async getAllWorkflows(): Promise<IFlow[]> {
    const response = await fetchJSON<any>({
      method: Methods.GET,
      path: '/admin/workflows',
    });
    return response.data;
  }

  async getWorkflowById(id: string): Promise<IFlow> {
    const response = await fetchJSON<any>({
      method: Methods.GET,
      path: `/admin/workflows/${id}`,
    });
    return response.data;
  }

  async getWorkflowsByUser(email: string): Promise<IFlow[]> {
    const response = await fetchJSON<any>({
      method: Methods.GET,
      path: `/admin/workflows/user/${email}`,
    });
    return response.data;
  }

  async deleteWorkflow(id: string): Promise<void> {
    await fetchJSON<any>({
      method: Methods.DELETE,
      path: `/admin/workflows/${id}`,
    });
  }

  async toggleWorkflow(id: string, isActive: boolean): Promise<IFlow> {
    const response: any = await fetchJSON<{ isActive: boolean }>({
      method: Methods.PUT,
      path: `/admin/workflows/${id}/toggle`,
      body: { isActive },
    });
    return response.data;
  }
}

export const adminService = new AdminService();
