'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Globe2, Eye, EyeOff, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRegister } from '@/hooks/use-auth';

const schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Enter a valid email address'),
  organizationName: z.string().min(2, 'Organization name must be at least 2 characters'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[!@#$%^&*]/, 'Password must contain a special character'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

const FEATURES = [
  'Interactive GIS workspace with MapLibre GL',
  'Multi-tenant organization management',
  'Asset, well, and pipeline tracking',
  'Field surveys and inspection reports',
  'Real-time spatial analytics dashboard',
];

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: register, isPending } = useRegister();

  const { register: formRegister, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data: FormData) => register(data as any);

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left panel - features */}
      <div className="hidden lg:flex w-96 bg-gradient-to-b from-slate-900 to-slate-950 border-r border-white/5 flex-col justify-between p-10">
        <div>
          <div className="flex items-center gap-2.5 mb-12">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
              <Globe2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white">GeoVision</span>
              <span className="text-sky-400 font-light ml-1">Enterprise</span>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Start your free trial</h2>
          <p className="text-slate-400 text-sm mb-8 leading-relaxed">
            The most complete geospatial operations platform for energy, mining, and infrastructure teams.
          </p>
          <ul className="space-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-emerald-400" />
                </div>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-slate-600">No credit card required. Full access included.</p>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left">
            <h1 className="text-2xl font-bold text-white">Create your account</h1>
            <p className="text-sm text-slate-400 mt-1">Set up your workspace in under 2 minutes</p>
          </div>

          <div className="bg-slate-900 border border-white/10 rounded-xl p-6 shadow-xl">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="firstName" className="text-slate-300">First name</Label>
                  <Input id="firstName" placeholder="Jane" className="bg-slate-800 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-sky-500" {...formRegister('firstName')} />
                  {errors.firstName && <p className="text-xs text-red-400">{errors.firstName.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lastName" className="text-slate-300">Last name</Label>
                  <Input id="lastName" placeholder="Smith" className="bg-slate-800 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-sky-500" {...formRegister('lastName')} />
                  {errors.lastName && <p className="text-xs text-red-400">{errors.lastName.message}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-slate-300">Work email</Label>
                <Input id="email" type="email" placeholder="jane@company.com" className="bg-slate-800 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-sky-500" {...formRegister('email')} />
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="orgName" className="text-slate-300">Organization name</Label>
                <Input id="orgName" placeholder="Acme Energy Corp" className="bg-slate-800 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-sky-500" {...formRegister('organizationName')} />
                {errors.organizationName && <p className="text-xs text-red-400">{errors.organizationName.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-slate-300">Password</Label>
                <div className="relative">
                  <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="8+ characters" className="bg-slate-800 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-sky-500 pr-10" {...formRegister('password')} />
                  <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-slate-300">Confirm password</Label>
                <Input id="confirmPassword" type="password" placeholder="Repeat password" className="bg-slate-800 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-sky-500" {...formRegister('confirmPassword')} />
                {errors.confirmPassword && <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>}
              </div>

              <Button type="submit" className="w-full bg-sky-600 hover:bg-sky-500 text-white h-10" disabled={isPending}>
                {isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating account...</> : 'Create account'}
              </Button>

              <p className="text-xs text-slate-500 text-center leading-relaxed">
                By signing up, you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>
          </div>

          <p className="text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-sky-400 hover:text-sky-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
