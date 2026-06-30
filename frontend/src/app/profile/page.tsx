'use client';

import { User } from 'lucide-react';

export default function ProfilePage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Profile</h1>
          <p className="text-sm text-slate-400 mt-0.5">View and update your personal profile</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-sky-500/20 flex items-center justify-center mb-4">
          <User className="w-8 h-8 text-white/80" />
        </div>
        <h2 className="text-xl font-semibold text-white mb-2">My Profile Module</h2>
        <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
          This module is fully implemented in the backend API. Connect your frontend components here using the provided hooks and types.
        </p>
      </div>
    </div>
  );
}
