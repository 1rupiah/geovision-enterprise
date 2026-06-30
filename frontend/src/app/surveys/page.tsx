'use client';

import { motion } from 'framer-motion';
import { ClipboardList } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useSurveys } from '@/hooks/use-data';
import { statusBg } from '@/lib/utils';
import type { Survey } from '@/types';

export default function SurveysPage() {
  const { data, isLoading } = useSurveys({ page: 1, limit: 20 });
  const surveys = data?.data ?? [];

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Field Surveys</h1>
        <p className="text-sm text-slate-400 mt-0.5">Plan, assign, and review field surveys</p>
      </div>

      <Card className="bg-slate-900 border-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Survey</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Type</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-slate-500 font-medium text-xs uppercase tracking-wider">Length / Area</TableHead>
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
                </TableRow>
              ))
            ) : surveys.length === 0 ? (
              <TableRow className="border-0">
                <TableCell colSpan={4} className="text-center py-16 text-slate-500">
                  <ClipboardList className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="font-medium">No surveys found</p>
                </TableCell>
              </TableRow>
            ) : (
              surveys.map((survey: Survey) => (
                <motion.tr key={survey.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-white/5 hover:bg-white/3 transition-colors cursor-pointer">
                  <TableCell><p className="text-sm font-medium text-white">{survey.name}</p></TableCell>
                  <TableCell><span className="text-sm text-slate-300">{survey.type}</span></TableCell>
                  <TableCell><Badge className={`text-xs border ${statusBg(survey.status)}`}>{survey.status.replace(/_/g, ' ')}</Badge></TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-300">
                      {survey.lengthKm ? `${survey.lengthKm} km` : survey.area ? `${survey.area} km²` : '-'}
                    </span>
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
