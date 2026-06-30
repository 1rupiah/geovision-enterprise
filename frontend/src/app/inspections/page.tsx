'use client';

import { motion } from 'framer-motion';
import { ClipboardCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useInspections } from '@/hooks/use-data';
import { statusBg } from '@/lib/utils';
import type { Inspection } from '@/types';

export default function InspectionsPage() {
  const { data, isLoading } = useInspections({ page: 1, limit: 20 });
  const inspections = data?.data ?? [];

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Inspections</h1>
        <p className="text-sm text-slate-400 mt-0.5">Schedule and record safety inspections</p>
      </div>

      <Card className="bg-slate-900 border-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Title</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Type</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Severity</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-36 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24 bg-white/5 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20 bg-white/5 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12 bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : inspections.length === 0 ? (
              <TableRow className="border-0">
                <TableCell colSpan={5} className="text-center py-16 text-slate-500">
                  <ClipboardCheck className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="font-medium">No inspections found</p>
                </TableCell>
              </TableRow>
            ) : (
              inspections.map((inspection: Inspection) => (
                <motion.tr key={inspection.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-white/5 hover:bg-white/3 transition-colors cursor-pointer">
                  <TableCell><p className="text-sm font-medium text-white">{inspection.title}</p></TableCell>
                  <TableCell><span className="text-sm text-slate-300">{inspection.type}</span></TableCell>
                  <TableCell><Badge className={`text-xs border ${statusBg(inspection.status)}`}>{inspection.status.replace(/_/g, ' ')}</Badge></TableCell>
                  <TableCell><Badge className={`text-xs border ${statusBg(inspection.severity)}`}>{inspection.severity}</Badge></TableCell>
                  <TableCell><span className="text-sm text-slate-300">{inspection.score ? `${inspection.score}%` : '-'}</span></TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
