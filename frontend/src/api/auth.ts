import { apiClient } from './client';
import { User } from '../types';

export interface AuthResponse {
  user: User;
  token: string;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiClient.post<{ data: AuthResponse }>('/auth/register', payload);
  return res.data.data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiClient.post<{ data: AuthResponse }>('/auth/login', payload);
  return res.data.data;
}
