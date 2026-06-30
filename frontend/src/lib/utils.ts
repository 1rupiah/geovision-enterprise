import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, fmt = 'dd MMM yyyy') {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function formatDateTime(date: string | Date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd MMM yyyy HH:mm');
}

export function timeAgo(date: string | Date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatNumber(n: number, decimals = 0) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: decimals }).format(n);
}

export function formatCurrency(amount: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}

export function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function formatCoordinate(value: number, type: 'lat' | 'lon') {
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const min = Math.floor((abs - deg) * 60);
  const sec = ((abs - deg - min / 60) * 3600).toFixed(2);
  const dir = type === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${deg}° ${min}' ${sec}" ${dir}`;
}

export function truncate(str: string, maxLen = 40) {
  return str.length > maxLen ? `${str.slice(0, maxLen)}...` : str;
}

export function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: 'text-emerald-400',
    OPERATIONAL: 'text-emerald-400',
    PRODUCING: 'text-emerald-400',
    COMPLETED: 'text-emerald-400',
    INACTIVE: 'text-slate-400',
    PLANNED: 'text-blue-400',
    DRAFT: 'text-slate-400',
    IN_PROGRESS: 'text-sky-400',
    UNDER_MAINTENANCE: 'text-amber-400',
    ON_HOLD: 'text-amber-400',
    SCHEDULED: 'text-blue-400',
    CRITICAL: 'text-rose-400',
    ABANDONED: 'text-red-400',
    DECOMMISSIONED: 'text-red-400',
    FAILED: 'text-red-400',
    CANCELLED: 'text-red-400',
    SUSPENDED: 'text-red-400',
  };
  return map[status] ?? 'text-slate-400';
}

export function statusBg(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    OPERATIONAL: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    PRODUCING: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    COMPLETED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    INACTIVE: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    PLANNED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    DRAFT: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    IN_PROGRESS: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    UNDER_MAINTENANCE: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    ON_HOLD: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    SCHEDULED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    CRITICAL: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    ABANDONED: 'bg-red-500/10 text-red-400 border-red-500/20',
    FAILED: 'bg-red-500/10 text-red-400 border-red-500/20',
    CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
    SUSPENDED: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return map[status] ?? 'bg-slate-500/10 text-slate-400 border-slate-500/20';
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, wait: number) {
  let timer: ReturnType<typeof setTimeout>;
  return function (...args: Parameters<T>) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  return keys.reduce((acc, key) => {
    acc[key] = obj[key];
    return acc;
  }, {} as Pick<T, K>);
}

export function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj };
  keys.forEach((key) => delete result[key]);
  return result as Omit<T, K>;
}
