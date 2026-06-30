'use client';

import { Layers } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLayers } from '@/hooks/use-data';

export default function LayersPage() {
  const { data, isLoading } = useLayers({ page: 1, limit: 50 });
  const layers = data?.data ?? [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Layer Manager</h1>
        <p className="text-sm text-slate-400 mt-0.5">Manage and style geospatial data layers</p>
      </div>

      {isLoading ? (
        <Card className="bg-slate-900 border-white/5 p-8 text-center text-slate-500">Loading...</Card>
      ) : layers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-4">
            <Layers className="w-8 h-8 text-white/80" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">No Layers Yet</h2>
          <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
            Create your first map layer to start visualizing geospatial data.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {layers.map((layer) => (
            <Card key={layer.id} className="bg-slate-900 border-white/5 p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-white">{layer.name}</p>
                <Badge className="text-xs bg-indigo-500/10 text-indigo-400 border-indigo-500/20">{layer.type.replace(/_/g, ' ')}</Badge>
              </div>
              <p className="text-xs text-slate-500">{layer.geometryType ?? 'Raster'}</p>
              <p className="text-xs text-slate-600 mt-2">{layer.featureCount ?? 0} features</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
