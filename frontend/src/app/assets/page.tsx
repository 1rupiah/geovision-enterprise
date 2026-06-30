'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Box, MapPin, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAssets, useAssetStats } from '@/hooks/use-data';
import { formatDate, statusBg, timeAgo } from '@/lib/utils';
import type { Asset } from '@/types';

const ASSET_STATUSES = ['OPERATIONAL', 'UNDER_MAINTENANCE', 'INACTIVE', 'DECOMMISSIONED', 'PLANNED'];

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Card className="bg-slate-900 border-white/5">
      <CardContent className="p-4 text-center">
        <div className={`text-2xl font-bold ${color}`}>{value}</div>
        <div className="text-xs text-slate-500 mt-1">{label}</div>
      </CardContent>
    </Card>
  );
}

export default function AssetsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAssets({ page, search, status: status || undefined, limit: 20 });
  const { data: stats } = useAssetStats() as { data: { byStatus: Array<{ status: string; _count: number }> } | undefined };

  const byStatus = stats?.byStatus ?? [];
  const operational = byStatus.find((s) => s.status === 'OPERATIONAL')?._count ?? 0;
  const maintenance = byStatus.find((s) => s.status === 'UNDER_MAINTENANCE')?._count ?? 0;
  const inactive = byStatus.find((s) => s.status === 'INACTIVE')?._count ?? 0;

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Asset Management</h1>
          <p className="text-sm text-slate-400 mt-0.5">Track and manage all physical assets</p>
        </div>
        <Button className="bg-sky-600 hover:bg-sky-500 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Asset
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Operational" value={operational} color="text-emerald-400" />
        <StatCard label="Under Maintenance" value={maintenance} color="text-amber-400" />
        <StatCard label="Inactive" value={inactive} color="text-slate-400" />
      </div>

      {/* Filters */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search assets..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 bg-slate-900 border-white/10 text-white placeholder:text-slate-500"
          />
        </div>
        <Select value={status} onValueChange={(v) => { setStatus(v === 'ALL' ? '' : v); setPage(1); }}>
          <SelectTrigger className="w-44 bg-slate-900 border-white/10 text-white">
            <Filter className="w-4 h-4 mr-2 text-slate-500" />
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            {ASSET_STATUSES.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
          </SelectContent>
        </Select>
        {data?.meta && (
          <span className="text-sm text-slate-500 ml-auto">
            {data.meta.total} assets
          </span>
        )}
      </div>

      {/* Table */}
      <Card className="bg-slate-900 border-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Asset</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Type</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Location</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Project</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-36 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24 bg-white/5 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : data?.data?.length === 0 ? (
              <TableRow className="border-0">
                <TableCell colSpan={6} className="text-center py-16 text-slate-500">
                  <Box className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="font-medium">No assets found</p>
                  <p className="text-xs mt-1">Add your first asset to get started</p>
                </TableCell>
              </TableRow>
            ) : (
              data?.data?.map((asset: Asset) => (
                <motion.tr
                  key={asset.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-white/5 hover:bg-white/3 transition-colors cursor-pointer"
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-sky-500/10 flex items-center justify-center flex-shrink-0">
                        <Box className="w-3.5 h-3.5 text-sky-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{asset.name}</p>
                        <p className="text-xs text-slate-500 font-mono">{asset.code}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-300">{asset.type}</span>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-xs border ${statusBg(asset.status)}`}>
                      {asset.status.replace(/_/g, ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {asset.latitude && asset.longitude ? (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin className="w-3 h-3 text-sky-500" />
                        {asset.latitude.toFixed(4)}, {asset.longitude.toFixed(4)}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-600">No coordinates</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {asset.project ? (
                      <span className="text-xs text-slate-300">{asset.project.name}</span>
                    ) : (
                      <span className="text-xs text-slate-600">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-slate-500">{timeAgo(asset.updatedAt)}</span>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Pagination */}
      {data?.meta && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-400">
          <span>Page {data.meta.page} of {data.meta.totalPages}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="border-white/10 hover:bg-white/5" disabled={!data.meta.hasPrevPage} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button size="sm" variant="outline" className="border-white/10 hover:bg-white/5" disabled={!data.meta.hasNextPage} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
