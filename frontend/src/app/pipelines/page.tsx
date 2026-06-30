'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth.store';
import { get } from '@/lib/api-client';
import { statusBg } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';

interface Pipeline {
  id: string; name: string; code: string; type: string; status: string;
  lengthKm?: number; material?: string; operator?: string;
}

export default function PipelinesPage() {
  const orgId = useAuthStore((s) => s.currentOrganizationId);
  const { data, isLoading } = useQuery({
    queryKey: ['pipelines', orgId],
    queryFn: () => get<{ data: Pipeline[] }>(`/organizations/${orgId}/pipelines`),
    enabled: !!orgId,
  });

  const pipelines = data?.data ?? [];

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Pipeline Infrastructure</h1>
        <p className="text-sm text-slate-400 mt-0.5">Track pipeline networks, segments, and integrity</p>
      </div>

      <Card className="bg-slate-900 border-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Pipeline</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Type</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Length (km)</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Material</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Operator</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-36 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24 bg-white/5 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24 bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : pipelines.length === 0 ? (
              <TableRow className="border-0">
                <TableCell colSpan={6} className="text-center py-16 text-slate-500">
                  <GitBranch className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="font-medium">No pipelines found</p>
                </TableCell>
              </TableRow>
            ) : (
              pipelines.map((pipeline) => (
                <motion.tr
                  key={pipeline.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-white/5 hover:bg-white/3 transition-colors cursor-pointer"
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                        <GitBranch className="w-3.5 h-3.5 text-violet-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{pipeline.name}</p>
                        <p className="text-xs text-slate-500 font-mono">{pipeline.code}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><span className="text-sm text-slate-300">{pipeline.type}</span></TableCell>
                  <TableCell>
                    <Badge className={`text-xs border ${statusBg(pipeline.status)}`}>{pipeline.status.replace(/_/g, ' ')}</Badge>
                  </TableCell>
                  <TableCell><span className="text-sm text-slate-300">{pipeline.lengthKm ?? '-'}</span></TableCell>
                  <TableCell><span className="text-sm text-slate-300">{pipeline.material ?? '-'}</span></TableCell>
                  <TableCell><span className="text-sm text-slate-300">{pipeline.operator ?? '-'}</span></TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
