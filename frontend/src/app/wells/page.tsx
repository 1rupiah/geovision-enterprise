'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Drill, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useWells } from '@/hooks/use-data';
import { statusBg } from '@/lib/utils';
import type { Well } from '@/types';

export default function WellsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useWells({ page, search, limit: 20 });

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Well Management</h1>
          <p className="text-sm text-slate-400 mt-0.5">Monitor and manage oil, gas, and water wells</p>
        </div>
        <Button className="bg-sky-600 hover:bg-sky-500 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Register Well
        </Button>
      </div>

      <div className="flex gap-3 items-center">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search wells..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 bg-slate-900 border-white/10 text-white placeholder:text-slate-500"
          />
        </div>
        {data?.meta && <span className="text-sm text-slate-500 ml-auto">{data.meta.total} wells</span>}
      </div>

      <Card className="bg-slate-900 border-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Well</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">API Number</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Type</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Field</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Location</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-36 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24 bg-white/5 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28 bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : !data?.data || data.data.length === 0 ? (
              <TableRow className="border-0">
                <TableCell colSpan={6} className="text-center py-16 text-slate-500">
                  <Drill className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="font-medium">No wells found</p>
                </TableCell>
              </TableRow>
            ) : (
              data.data.map((well: Well) => (
                <motion.tr
                  key={well.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-white/5 hover:bg-white/3 transition-colors cursor-pointer"
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                        <Drill className="w-3.5 h-3.5 text-amber-400" />
                      </div>
                      <p className="text-sm font-medium text-white">{well.name}</p>
                    </div>
                  </TableCell>
                  <TableCell><span className="text-xs text-slate-400 font-mono">{well.apiNumber || '-'}</span></TableCell>
                  <TableCell><span className="text-sm text-slate-300">{well.type}</span></TableCell>
                  <TableCell>
                    <Badge className={`text-xs border ${statusBg(well.status)}`}>{well.status.replace(/_/g, ' ')}</Badge>
                  </TableCell>
                  <TableCell><span className="text-sm text-slate-300">{well.field || '-'}</span></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="w-3 h-3 text-amber-500" />
                      {well.latitude.toFixed(4)}, {well.longitude.toFixed(4)}
                    </div>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
