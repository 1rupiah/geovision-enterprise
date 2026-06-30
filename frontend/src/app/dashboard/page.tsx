'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';
import {
  FolderOpen, Box, Drill, GitBranch, ClipboardCheck,
  TrendingUp, AlertTriangle, Clock, Activity, RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useExecutiveDashboard } from '@/hooks/use-data';
import { useAuthStore } from '@/store/auth.store';
import { formatNumber, timeAgo } from '@/lib/utils';

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: '#10b981',
  OPERATIONAL: '#10b981',
  PRODUCING: '#10b981',
  COMPLETED: '#10b981',
  IN_PROGRESS: '#0ea5e9',
  SCHEDULED: '#3b82f6',
  UNDER_MAINTENANCE: '#f59e0b',
  ON_HOLD: '#f59e0b',
  INACTIVE: '#6b7280',
  DECOMMISSIONED: '#ef4444',
  CANCELLED: '#ef4444',
  FAILED: '#ef4444',
  CRITICAL: '#f43f5e',
};

const CHART_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#6b7280'];

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  color = 'text-sky-400',
  bg = 'bg-sky-500/10',
  loading = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  bg?: string;
  loading?: boolean;
}) {
  return (
    <Card className="bg-slate-900 border-white/5">
      <CardContent className="p-5">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-24 bg-white/5" />
            <Skeleton className="h-8 w-16 bg-white/5" />
            <Skeleton className="h-3 w-20 bg-white/5" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white tracking-tight">
              {typeof value === 'number' ? formatNumber(value) : value}
            </p>
            {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading, refetch, dataUpdatedAt } = useExecutiveDashboard();

  const kpis = data?.kpis;
  const charts = data?.charts;

  const assetStatusData = useMemo(() =>
    charts?.assetsByStatus?.map((item) => ({
      name: item.status.replace(/_/g, ' '),
      value: item._count,
      color: STATUS_COLORS[item.status] ?? '#6b7280',
    })) ?? [],
    [charts],
  );

  const projectTypeData = useMemo(() =>
    charts?.projectsByType?.map((item, i) => ({
      name: item.type.replace(/_/g, ' '),
      count: item._count,
      fill: CHART_COLORS[i % CHART_COLORS.length],
    })) ?? [],
    [charts],
  );

  const inspectionData = useMemo(() =>
    charts?.inspectionTrend?.map((item) => ({
      status: item.status.replace(/_/g, ' '),
      count: item._count,
    })) ?? [],
    [charts],
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {greeting}, {user?.firstName}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Executive overview of your geospatial operations
          </p>
        </div>
        <div className="flex items-center gap-3">
          {dataUpdatedAt > 0 && (
            <span className="text-xs text-slate-500">
              Updated {timeAgo(new Date(dataUpdatedAt))}
            </span>
          )}
          <Button
            size="sm"
            variant="outline"
            className="border-white/10 text-slate-400 hover:text-white hover:bg-white/5"
            onClick={() => refetch()}
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Alert banner */}
      {kpis && kpis.criticalInspections > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3"
        >
          <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <p className="text-sm text-rose-300">
            <span className="font-semibold">{kpis.criticalInspections} critical inspection{kpis.criticalInspections > 1 ? 's' : ''}</span>
            {' '}require immediate attention.
          </p>
          <Badge className="ml-auto bg-rose-500/20 text-rose-400 border-rose-500/30 text-xs">
            Critical
          </Badge>
        </motion.div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard icon={FolderOpen} label="Total Projects" value={kpis?.totalProjects ?? 0}
          sub={`${kpis?.activeProjects ?? 0} active`} loading={isLoading} />
        <KpiCard icon={Box} label="Total Assets" value={kpis?.totalAssets ?? 0}
          sub={`${kpis?.assetOperationalRate ?? 0}% operational`}
          color="text-emerald-400" bg="bg-emerald-500/10" loading={isLoading} />
        <KpiCard icon={Drill} label="Wells" value={kpis?.totalWells ?? 0}
          color="text-amber-400" bg="bg-amber-500/10" loading={isLoading} />
        <KpiCard icon={GitBranch} label="Pipelines" value={kpis?.totalPipelines ?? 0}
          color="text-violet-400" bg="bg-violet-500/10" loading={isLoading} />
        <KpiCard icon={ClipboardCheck} label="Inspections" value={kpis?.totalInspections ?? 0}
          sub={`${kpis?.pendingInspections ?? 0} pending`}
          color="text-orange-400" bg="bg-orange-500/10" loading={isLoading} />
        <KpiCard icon={Activity} label="Surveys (30d)" value={kpis?.recentSurveys ?? 0}
          color="text-cyan-400" bg="bg-cyan-500/10" loading={isLoading} />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Asset status donut */}
        <Card className="bg-slate-900 border-white/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Asset Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-48">
                <Skeleton className="w-32 h-32 rounded-full bg-white/5" />
              </div>
            ) : assetStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={assetStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {assetStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Legend
                    iconSize={8}
                    iconType="circle"
                    formatter={(value) => <span className="text-xs text-slate-400">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-slate-500 text-sm">No data yet</div>
            )}
          </CardContent>
        </Card>

        {/* Projects by type bar */}
        <Card className="bg-slate-900 border-white/5 lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Projects by Industry</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2 h-48 flex flex-col justify-end">
                {[60, 80, 40, 90, 55].map((h, i) => (
                  <Skeleton key={i} className="bg-white/5 rounded" style={{ height: `${h * 0.4}px` }} />
                ))}
              </div>
            ) : projectTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={projectTypeData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {projectTypeData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-slate-500 text-sm">No projects yet</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Inspection trend */}
      <Card className="bg-slate-900 border-white/5">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-slate-300">Inspection Status (Last 30 Days)</CardTitle>
            <Badge className="bg-sky-500/10 text-sky-400 border-sky-500/20 text-xs">30 days</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32 bg-white/5 rounded" />
          ) : inspectionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={inspectionData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="status" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-32 text-slate-500 text-sm">No inspection data</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
