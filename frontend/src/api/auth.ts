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
  turnstileToken?: string;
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

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const res = await apiClient.post<{ data: { message: string } }>(
    '/auth/forgot-password',
    { email }
  );
  return res.data.data;
}

export async function resetPassword(payload: {
  token: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const res = await apiClient.post<{ data: { message: string } }>('/auth/reset-password', payload);
  return res.data.data;
}
