import api from "../config/api";
import type { LoginRequest, LoginResponse, User } from "../types";

export const authService = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>(
      "/auth/login",
      credentials
    );
    return response.data;
  },

  register: async (data: {
    email: string;
    password: string;
    fullName: string;
  }) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get("/auth/profile");
    return response.data;
  },

  updateProfile: async (data: { fullName?: string; avatarUrl?: string }) => {
    const response = await api.put("/auth/profile", data);
    return response.data;
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const response = await api.post("/auth/change-password", data);
    return response.data;
  },

  // Admin Users Management - NEW ENDPOINTS
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get("/auth/users");
    return response.data.data;
  },

  getUserById: async (userId: string): Promise<User> => {
    const response = await api.get(`/auth/users/${userId}`);
    return response.data.data;
  },

  updateUser: async (userId: string, data: Partial<User>): Promise<User> => {
    const response = await api.put(`/auth/users/${userId}`, data);
    return response.data.data;
  },

  deleteUser: async (userId: string): Promise<void> => {
    await api.delete(`/auth/users/${userId}`);
  },
};


