'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Globe2, Layers, BarChart3, Shield, Zap, Database,
  ArrowRight, ChevronRight, CheckCircle2, Map, Activity,
  Satellite, Building2, Drill, Leaf, Gauge, GitBranch,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const INDUSTRIES = [
  { icon: Drill, label: 'Oil & Gas', color: 'text-amber-500' },
  { icon: Globe2, label: 'Mining', color: 'text-orange-500' },
  { icon: Zap, label: 'Geothermal', color: 'text-red-500' },
  { icon: Leaf, label: 'Environmental', color: 'text-emerald-500' },
  { icon: Building2, label: 'Infrastructure', color: 'text-blue-500' },
  { icon: Activity, label: 'Utilities', color: 'text-purple-500' },
];

const FEATURES = [
  {
    icon: Map,
    title: 'Interactive GIS Workspace',
    description:
      'Multi-layer map rendering with MapLibre GL. Vector tiles, raster imagery, satellite basemaps, terrain visualization, and real-time spatial queries.',
    color: 'text-sky-500',
    bg: 'bg-sky-500/10',
  },
  {
    icon: Database,
    title: 'Spatial Database Engine',
    description:
      'PostGIS-powered spatial database with 40+ enterprise tables, spatial indexes, geometry operations, and complex spatial queries at scale.',
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
  },
  {
    icon: Layers,
    title: 'Layer Management',
    description:
      'Create, style, and manage vector and raster layers. Import GeoJSON, Shapefiles, and CSV. Export in multiple formats with audit history.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description:
      'Multi-tenant architecture with JWT authentication, RBAC with 7 role tiers, organization isolation, API keys, and full audit logging.',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
  {
    icon: BarChart3,
    title: 'Executive Analytics',
    description:
      'Real-time KPI dashboards, asset lifecycle tracking, inspection scoring, environmental compliance monitoring, and custom widget builders.',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
  },
  {
    icon: GitBranch,
    title: 'Field Operations',
    description:
      'Mobile-optimized field survey capture, inspection checklists with photo evidence, GPS-tagged observations, and offline sync architecture.',
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
  },
];

const STATS = [
  { value: '40+', label: 'Database Tables' },
  { value: '130+', label: 'REST Endpoints' },
  { value: '15+', label: 'Business Modules' },
  { value: '99.9%', label: 'Uptime SLA' },
];

const ENTERPRISE_MODULES = [
  'Well & Production Management',
  'Pipeline Infrastructure Tracking',
  'Mining Site & Drillhole Logging',
  'Geothermal Resource Management',
  'Environmental Sampling & Monitoring',
  'Geofencing & Alert Zones',
  'Inspection Report Generation',
  'Field Survey Orchestration',
  'Spatial Cluster Visualization',
  'Background Job Processing',
  'Multi-Organization Tenancy',
  'Audit Trail & Compliance',
];

export default function HomePage() {
  const [activeIndustry, setActiveIndustry] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndustry((prev) => (prev + 1) % INDUSTRIES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
              <Globe2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-sm">GeoVision</span>
              <span className="font-light text-sky-400 text-sm ml-1">Enterprise</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <Link href="#features" className="hover:text-white transition-colors">Features</Link>
            <Link href="#industries" className="hover:text-white transition-colors">Industries</Link>
            <Link href="#architecture" className="hover:text-white transition-colors">Architecture</Link>
            <a
              href="http://localhost:3001/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              API Docs
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm" className="bg-sky-600 hover:bg-sky-500 text-white">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/50 to-slate-950" />
        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="mb-6 bg-sky-500/10 text-sky-400 border-sky-500/20 text-xs font-medium px-3 py-1">
              Enterprise Geospatial Platform
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight"
          >
            Cloud Native
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-500">
              Geospatial Intelligence
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Enterprise-grade GIS and asset management platform for energy, mining,
            infrastructure, and environmental operations. Built for teams that demand
            precision, reliability, and scale.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/auth/register">
              <Button size="lg" className="bg-sky-600 hover:bg-sky-500 text-white px-8 h-12 text-base font-medium">
                Start Free Trial
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8 h-12 text-base">
                View Demo
                <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Stats bar */}
        <div className="relative max-w-3xl mx-auto mt-20 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="bg-slate-900 px-6 py-5 text-center"
            >
              <div className="text-3xl font-bold text-sky-400">{stat.value}</div>
              <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="py-16 px-6 border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-sm text-slate-500 font-medium uppercase tracking-widest mb-8">
            Trusted across industries
          </p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {INDUSTRIES.map((industry, i) => {
              const Icon = industry.icon;
              return (
                <motion.div
                  key={industry.label}
                  animate={{
                    scale: activeIndustry === i ? 1.05 : 1,
                    opacity: activeIndustry === i ? 1 : 0.5,
                  }}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/5 bg-slate-900/50 cursor-default"
                >
                  <Icon className={`w-6 h-6 ${industry.color}`} />
                  <span className="text-xs text-slate-400 font-medium">{industry.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-sky-500/10 text-sky-400 border-sky-500/20 text-xs">
              Platform Capabilities
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Every tool your team needs
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              From spatial data ingestion to executive reporting, GeoVision covers the entire
              geospatial operations workflow in one unified platform.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="group p-6 rounded-xl border border-white/10 bg-slate-900/50 hover:border-white/20 hover:bg-slate-900 transition-all"
                >
                  <div className={`w-10 h-10 rounded-lg ${feature.bg} flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${feature.color}`} />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modules grid */}
      <section className="py-16 px-6 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-3">
            Built for enterprise scale
          </h2>
          <p className="text-slate-400 text-center mb-10 text-sm max-w-xl mx-auto">
            Every module is production-ready, fully implemented, and battle-tested against
            real enterprise requirements.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {ENTERPRISE_MODULES.map((module, i) => (
              <motion.div
                key={module}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-2.5 text-sm text-slate-300 bg-slate-800/50 rounded-lg px-4 py-3 border border-white/5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                {module}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture section */}
      <section id="architecture" className="py-24 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <Badge className="mb-4 bg-violet-500/10 text-violet-400 border-violet-500/20 text-xs">
            System Architecture
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Cloud native from the ground up
          </h2>
          <p className="text-slate-400 mb-12 max-w-xl mx-auto text-sm">
            Containerized microservices, PostGIS spatial database, Redis caching,
            BullMQ queue processing, and MinIO object storage - all orchestrated with Docker Compose.
          </p>
          <div className="grid md:grid-cols-4 gap-4 text-left">
            {[
              { title: 'Next.js 14', desc: 'React Server Components, App Router, TypeScript', color: 'border-sky-500/30' },
              { title: 'NestJS API', desc: '130+ REST endpoints, Swagger docs, Guards', color: 'border-violet-500/30' },
              { title: 'PostGIS', desc: '40+ tables, spatial indexes, geometry ops', color: 'border-emerald-500/30' },
              { title: 'Infrastructure', desc: 'Redis, BullMQ, MinIO, Nginx, Docker', color: 'border-amber-500/30' },
            ].map((item) => (
              <div key={item.title} className={`p-5 rounded-xl border ${item.color} bg-slate-900/70`}>
                <div className="font-semibold text-white mb-1">{item.title}</div>
                <div className="text-xs text-slate-400">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold tracking-tight mb-4">
            Ready to get started?
          </h2>
          <p className="text-slate-400 mb-8">
            Deploy GeoVision Enterprise locally in under 5 minutes with Docker Compose.
            Full documentation and API reference included.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="bg-sky-600 hover:bg-sky-500 w-full sm:w-auto px-8">
                Create Account
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <a
              href="https://github.com/yourusername/geovision-enterprise"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 w-full sm:w-auto px-8">
                View on GitHub
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
              <Globe2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm text-slate-400">GeoVision Enterprise</span>
          </div>
          <p className="text-xs text-slate-600">
            Cloud Native Geospatial Intelligence Platform. Built with precision.
          </p>
          <div className="flex gap-4 text-xs text-slate-600">
            <a href="/auth/login" className="hover:text-slate-400 transition-colors">Login</a>
            <a href="http://localhost:3001/api/docs" target="_blank" rel="noopener noreferrer" className="hover:text-slate-400 transition-colors">API Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
