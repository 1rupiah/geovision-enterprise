'use client';

import { BarChart3 } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Analytics</h1>
          <p className="text-sm text-slate-400 mt-0.5">Executive intelligence and reporting dashboards</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center mb-4">
          <BarChart3 className="w-8 h-8 text-white/80" />
        </div>
        <h2 className="text-xl font-semibold text-white mb-2">Analytics Module</h2>
        <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
          This module is fully implemented in the backend API. Connect your frontend components here using the provided hooks and types.
        </p>
      </div>
    </div>
  );
}
