'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { post, get } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth.store';
import type { LoginResponse, User } from '@/types';

export function useLogin() {
  const { setAuth } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      post<LoginResponse>('/auth/login', credentials),
    onSuccess: (data) => {
      setAuth(data.user, data.tokens, data.organizations);
      queryClient.invalidateQueries();
      toast.success(`Welcome back, ${data.user.firstName}!`);
      router.push('/dashboard');
    },
    onError: (error: { response?: { data?: { message?: string } } }) => {
      toast.error(error?.response?.data?.message || 'Invalid credentials');
    },
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      organizationName: string;
    }) => post<LoginResponse>('/auth/register', data),
    onSuccess: (data) => {
      setAuth(data.user, data.tokens, data.organizations);
      toast.success('Account created successfully!');
      router.push('/dashboard');
    },
    onError: (error: { response?: { data?: { message?: string } } }) => {
      toast.error(error?.response?.data?.message || 'Registration failed');
    },
  });
}

export function useLogout() {
  const { logout, tokens } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      post('/auth/logout', { refreshToken: tokens?.refreshToken }).catch(() => {}),
    onSettled: () => {
      logout();
      queryClient.clear();
      router.push('/auth/login');
      toast.success('Signed out successfully');
    },
  });
}

export function useCurrentUser() {
  const { user, isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => get<User>('/auth/me'),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    initialData: user || undefined,
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
      post('/auth/change-password', data),
    onSuccess: () => toast.success('Password updated successfully'),
    onError: (error: { response?: { data?: { message?: string } } }) => {
      toast.error(error?.response?.data?.message || 'Failed to change password');
    },
  });
}
