'use client';

import { motion } from 'framer-motion';
import { Mountain } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth.store';
import { get } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

interface MiningSite {
  id: string; name: string; code: string; commodity: string; status: string;
  longitude: number; latitude: number; _count?: { drillholes: number };
}

export default function MiningPage() {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  const { data, isLoading } = useQuery({
    queryKey: ['mining-sites', orgId],
    queryFn: () => get<{ data: MiningSite[] }>(`/organizations/${orgId}/mining-sites`),
    enabled: !!orgId,
  });

  const sites = data?.data ?? [];

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Mining Sites</h1>
        <p className="text-sm text-slate-400 mt-0.5">Manage mining sites, drillholes, and samples</p>
      </div>

      <Card className="bg-slate-900 border-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Site</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Commodity</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Drillholes</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Location</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-36 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24 bg-white/5 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28 bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : sites.length === 0 ? (
              <TableRow className="border-0">
                <TableCell colSpan={5} className="text-center py-16 text-slate-500">
                  <Mountain className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="font-medium">No mining sites found</p>
                </TableCell>
              </TableRow>
            ) : (
              sites.map((site) => (
                <motion.tr
                  key={site.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-white/5 hover:bg-white/3 transition-colors cursor-pointer"
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                        <Mountain className="w-3.5 h-3.5 text-orange-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{site.name}</p>
                        <p className="text-xs text-slate-500 font-mono">{site.code}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><span className="text-sm text-slate-300">{site.commodity}</span></TableCell>
                  <TableCell><span className="text-sm text-emerald-400">{site.status}</span></TableCell>
                  <TableCell><span className="text-sm text-slate-300">{site._count?.drillholes ?? 0}</span></TableCell>
                  <TableCell><span className="text-xs text-slate-400">{site.latitude.toFixed(4)}, {site.longitude.toFixed(4)}</span></TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
