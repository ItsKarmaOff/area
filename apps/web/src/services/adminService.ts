import { fetchJSON, Methods } from "./fetch";
import {
  IAdminStatistics,
  IAdminResponse,
  IUser,
  IFlow,
  UserRole,
} from "@repo/types";

class AdminService {
  private getAuthHeaders() {
    return "";
  }

  async getStatistics(): Promise<IAdminStatistics> {
    const response = await fetchJSON<IAdminResponse<IAdminStatistics>>({
      method: Methods.GET,
      path: "/admin/statistics",
      token: this.getAuthHeaders(),
    });
    return response.data;
  }

  async getAllUsers(): Promise<IUser[]> {
    const response = await fetchJSON<IAdminResponse<IUser[]>>({
      method: Methods.GET,
      path: "/admin/users",
      token: this.getAuthHeaders(),
    });
    return response.data;
  }

  async getUserById(id: string): Promise<IUser> {
    const response = await fetchJSON<IAdminResponse<IUser>>({
      method: Methods.GET,
      path: `/admin/users/${id}`,
      token: this.getAuthHeaders(),
    });
    return response.data;
  }

  async updateUser(id: string, updates: Partial<IUser>): Promise<IUser> {
    const response = await fetchJSON<Partial<IUser>>({
      method: Methods.PUT,
      path: `/admin/users/${id}`,
      body: updates,
      token: this.getAuthHeaders(),
    });
    return (response as IAdminResponse<IUser>).data;
  }

  async deleteUser(id: string): Promise<void> {
    await fetchJSON<IAdminResponse<null>>({
      method: Methods.DELETE,
      path: `/admin/users/${id}`,
      token: this.getAuthHeaders(),
    });
  }

  async updateUserRole(id: string, role: UserRole): Promise<IUser> {
    const response = await fetchJSON<{ role: UserRole }>({
      method: Methods.PUT,
      path: `/admin/users/${id}/role`,
      body: { role },
      token: this.getAuthHeaders(),
    });
    return (response as IAdminResponse<IUser>).data;
  }

  async getAllWorkflows(): Promise<IFlow[]> {
    const response = await fetchJSON<IAdminResponse<IFlow[]>>({
      method: Methods.GET,
      path: "/admin/workflows",
      token: this.getAuthHeaders(),
    });
    return response.data;
  }

  async getWorkflowById(id: string): Promise<IFlow> {
    const response = await fetchJSON<IAdminResponse<IFlow>>({
      method: Methods.GET,
      path: `/admin/workflows/${id}`,
      token: this.getAuthHeaders(),
    });
    return response.data;
  }

  async getWorkflowsByUser(email: string): Promise<IFlow[]> {
    const response = await fetchJSON<IAdminResponse<IFlow[]>>({
      method: Methods.GET,
      path: `/admin/workflows/user/${email}`,
      token: this.getAuthHeaders(),
    });
    return response.data;
  }

  async deleteWorkflow(id: string): Promise<void> {
    await fetchJSON<IAdminResponse<null>>({
      method: Methods.DELETE,
      path: `/admin/workflows/${id}`,
      token: this.getAuthHeaders(),
    });
  }

  async toggleWorkflow(id: string, isActive: boolean): Promise<IFlow> {
    const response = await fetchJSON<{ isActive: boolean }>({
      method: Methods.PUT,
      path: `/admin/workflows/${id}/toggle`,
      body: { isActive },
      token: this.getAuthHeaders(),
    });
    return (response as IAdminResponse<IFlow>).data;
  }
}

export const adminService = new AdminService();
