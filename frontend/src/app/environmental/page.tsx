'use client';

import { Leaf } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useAuthStore } from '@/store/auth.store';
import { get } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

interface EnvSite { id: string; name: string; code: string; status: string; siteType?: string }

export default function EnvironmentalPage() {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  const { data, isLoading } = useQuery({
    queryKey: ['environmental-sites', orgId],
    queryFn: () => get<{ data: EnvSite[] }>(`/organizations/${orgId}/environmental-sites`),
    enabled: !!orgId,
  });
  const sites = data?.data ?? [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Environmental Monitoring</h1>
        <p className="text-sm text-slate-400 mt-0.5">Track environmental sites, sampling, and compliance</p>
      </div>
      {isLoading ? (
        <Card className="bg-slate-900 border-white/5 p-8 text-center text-slate-500">Loading...</Card>
      ) : sites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-4">
            <Leaf className="w-8 h-8 text-white/80" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">No Environmental Sites Yet</h2>
          <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
            Environmental monitoring sites will appear here once added.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {sites.map((site) => (
            <Card key={site.id} className="bg-slate-900 border-white/5 p-5">
              <p className="text-sm font-medium text-white">{site.name}</p>
              <p className="text-xs text-slate-500 font-mono mt-1">{site.code}</p>
              <p className="text-xs text-slate-400 mt-1">{site.siteType}</p>
              <p className="text-xs text-emerald-400 mt-2">{site.status}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
