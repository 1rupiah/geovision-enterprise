'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { get, post, patch, del } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth.store';
import type {
  Project, Asset, Well, Inspection, Survey, Layer,
  PaginatedResult, ExecutiveDashboard, Notification,
} from '@/types';

function useOrgId() {
  return useAuthStore.getState().currentOrganizationId!;
}

// Projects
export function useProjects(params?: { page?: number; limit?: number; search?: string; status?: string }) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['projects', orgId, params],
    queryFn: () => get<PaginatedResult<Project>>(`/organizations/${orgId}/projects`, { params }),
    enabled: !!orgId,
    staleTime: 30_000,
  });
}

export function useProject(id: string) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['projects', orgId, id],
    queryFn: () => get<Project>(`/organizations/${orgId}/projects/${id}`),
    enabled: !!orgId && !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const orgId = useOrgId();
  return useMutation({
    mutationFn: (data: Partial<Project>) => post<Project>(`/organizations/${orgId}/projects`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created successfully');
    },
    onError: () => toast.error('Failed to create project'),
  });
}

export function useUpdateProject(id: string) {
  const queryClient = useQueryClient();
  const orgId = useOrgId();
  return useMutation({
    mutationFn: (data: Partial<Project>) => patch<Project>(`/organizations/${orgId}/projects/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project updated');
    },
  });
}

// Assets
export function useAssets(params?: { page?: number; limit?: number; search?: string; status?: string; type?: string }) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['assets', orgId, params],
    queryFn: () => get<PaginatedResult<Asset>>(`/organizations/${orgId}/assets`, { params }),
    enabled: !!orgId,
    staleTime: 30_000,
  });
}

export function useAsset(id: string) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['assets', orgId, id],
    queryFn: () => get<Asset>(`/organizations/${orgId}/assets/${id}`),
    enabled: !!orgId && !!id,
  });
}

export function useAssetStats() {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['assets', orgId, 'stats'],
    queryFn: () => get<unknown>(`/organizations/${orgId}/assets/stats`),
    enabled: !!orgId,
    staleTime: 60_000,
  });
}

export function useCreateAsset() {
  const queryClient = useQueryClient();
  const orgId = useOrgId();
  return useMutation({
    mutationFn: (data: Partial<Asset>) => post<Asset>(`/organizations/${orgId}/assets`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Asset created successfully');
    },
    onError: () => toast.error('Failed to create asset'),
  });
}

// Wells
export function useWells(params?: { page?: number; search?: string; status?: string; type?: string }) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['wells', orgId, params],
    queryFn: () => get<PaginatedResult<Well>>(`/organizations/${orgId}/wells`, { params }),
    enabled: !!orgId,
  });
}

export function useWell(id: string) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['wells', orgId, id],
    queryFn: () => get<Well>(`/organizations/${orgId}/wells/${id}`),
    enabled: !!orgId && !!id,
  });
}

// Inspections
export function useInspections(params?: { page?: number; search?: string; status?: string; projectId?: string }) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['inspections', orgId, params],
    queryFn: () => get<PaginatedResult<Inspection>>(`/organizations/${orgId}/inspections`, { params }),
    enabled: !!orgId,
  });
}

export function useInspectionStats() {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['inspections', orgId, 'stats'],
    queryFn: () => get<unknown>(`/organizations/${orgId}/inspections/stats`),
    enabled: !!orgId,
    staleTime: 60_000,
  });
}

// Surveys
export function useSurveys(params?: { page?: number; search?: string; status?: string; projectId?: string }) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['surveys', orgId, params],
    queryFn: () => get<PaginatedResult<Survey>>(`/organizations/${orgId}/surveys`, { params }),
    enabled: !!orgId,
  });
}

// Layers
export function useLayers(params?: { page?: number; search?: string; type?: string }) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['layers', orgId, params],
    queryFn: () => get<PaginatedResult<Layer>>(`/organizations/${orgId}/layers`, { params }),
    enabled: !!orgId,
  });
}

// Analytics
export function useExecutiveDashboard() {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['analytics', 'executive-dashboard', orgId],
    queryFn: () => get<ExecutiveDashboard>(`/organizations/${orgId}/analytics/executive-dashboard`),
    enabled: !!orgId,
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
  });
}

// Notifications
export function useNotifications(params?: { page?: number; unreadOnly?: boolean }) {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['notifications', orgId, params],
    queryFn: () => get<PaginatedResult<Notification>>(`/organizations/${orgId}/notifications`, { params }),
    enabled: !!orgId,
    refetchInterval: 60_000,
  });
}

export function useUnreadNotificationCount() {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  return useQuery({
    queryKey: ['notifications', orgId, 'unread-count'],
    queryFn: () => get<{ count: number }>(`/organizations/${orgId}/notifications/unread-count`),
    enabled: !!orgId,
    refetchInterval: 30_000,
  });
}
