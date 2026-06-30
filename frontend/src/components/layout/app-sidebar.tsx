'use client';

import React from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Globe2, LayoutDashboard, Map, Layers, Box, Drill, GitBranch,
  Mountain, Zap, Leaf, ClipboardCheck, ClipboardList, BarChart3,
  Bell, Settings, Shield, Users, LogOut, ChevronDown, Building2,
  Activity, FileText,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ href: string; icon: React.ElementType; label: string; badge?: string | null }>;
}> = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Executive Dashboard' },
      { href: '/map', icon: Map, label: 'GIS Workspace' },
      { href: '/assets', icon: Box, label: 'Asset Management' },
    ],
  },
  {
    label: 'Infrastructure',
    items: [
      { href: '/wells', icon: Drill, label: 'Well Management' },
      { href: '/pipelines', icon: GitBranch, label: 'Pipelines' },
      { href: '/mining', icon: Mountain, label: 'Mining Sites' },
      { href: '/geothermal', icon: Zap, label: 'Geothermal' },
    ],
  },
  {
    label: 'Field Operations',
    items: [
      { href: '/environmental', icon: Leaf, label: 'Environmental' },
      { href: '/surveys', icon: ClipboardList, label: 'Field Surveys' },
      { href: '/inspections', icon: ClipboardCheck, label: 'Inspections' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { href: '/analytics', icon: BarChart3, label: 'Analytics' },
      { href: '/layers', icon: Layers, label: 'Layer Manager' },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout, getCurrentOrganization } = useAuthStore();
  const currentOrg = getCurrentOrganization();

  const initials = user
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : 'GV';

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-slate-950 border-r border-white/5">
      {/* Logo */}
      <div className="h-16 flex items-center gap-2.5 px-4 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0">
          <Globe2 className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-bold text-white leading-none">GeoVision</div>
          <div className="text-xs text-sky-400 font-light mt-0.5">Enterprise</div>
        </div>
      </div>

      {/* Org switcher */}
      {currentOrg && (
        <div className="px-3 py-3 border-b border-white/5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left hover:bg-white/5 transition-colors">
                <div className="w-7 h-7 rounded bg-sky-600 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-white truncate">
                    {currentOrg.organization?.name || 'My Organization'}
                  </div>
                  <div className="text-2xs text-slate-500 mt-0.5 capitalize">
                    {currentOrg.role.toLowerCase().replace(/_/g, ' ')}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuItem asChild>
                <Link href="/settings/organization">Organization Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings/members">Team Members</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 no-scrollbar">
        <div className="space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="text-2xs font-semibold text-slate-600 uppercase tracking-widest mb-1.5 px-2">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors',
                          isActive
                            ? 'bg-sky-600/15 text-sky-400 font-medium'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5',
                        )}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <Badge className="h-4 text-2xs px-1.5 bg-rose-500/20 text-rose-400 border-rose-500/30">
                            {item.badge}
                          </Badge>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Bottom nav */}
      <div className="border-t border-white/5 py-3 px-3 space-y-0.5">
        <Link href="/notifications" className={cn('sidebar-item', pathname === '/notifications' && 'active')}>
          <Bell className="w-4 h-4" />
          <span className="text-sm">Notifications</span>
        </Link>
        <Link href="/settings" className={cn('sidebar-item', pathname.startsWith('/settings') && 'active')}>
          <Settings className="w-4 h-4" />
          <span className="text-sm">Settings</span>
        </Link>
        <Link href="/admin" className={cn('sidebar-item', pathname.startsWith('/admin') && 'active')}>
          <Shield className="w-4 h-4" />
          <span className="text-sm">Admin Panel</span>
        </Link>
      </div>

      {/* User profile */}
      <div className="border-t border-white/5 p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors">
              <Avatar className="w-7 h-7">
                <AvatarImage src={user?.avatar || undefined} />
                <AvatarFallback className="text-2xs bg-sky-600 text-white">{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 text-left">
                <div className="text-xs font-medium text-white truncate">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="text-2xs text-slate-500 truncate">{user?.email}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link href="/profile">View Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-rose-400 focus:text-rose-400"
              onClick={logout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
