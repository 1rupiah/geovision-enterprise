'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import {
  Map, Layers, Search, Plus, Minus, Compass, Maximize2,
  MapPin, Navigation, Satellite, Globe2, SlidersHorizontal,
  Box, Drill, GitBranch, X, Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { get } from '@/lib/api-client';

type BasemapStyle = 'dark' | 'satellite' | 'streets' | 'terrain';

const BASEMAP_STYLES: Record<BasemapStyle, string> = {
  dark: 'https://tiles.openfreemap.org/styles/dark',
  satellite: 'https://tiles.openfreemap.org/styles/positron',
  streets: 'https://tiles.openfreemap.org/styles/bright',
  terrain: 'https://tiles.openfreemap.org/styles/liberty',
};

type SpatialEntity = {
  id: string;
  entity_type: string;
  name: string;
  longitude: number;
  latitude: number;
  sub_type?: string;
  status?: string;
};

const ENTITY_COLORS: Record<string, string> = {
  asset: '#0ea5e9',
  well: '#f59e0b',
  mining_site: '#ef4444',
  pipeline: '#8b5cf6',
};

export default function MapPage() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [basemap, setBasemap] = useState<BasemapStyle>('dark');
  const [showLayers, setShowLayers] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<SpatialEntity | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SpatialEntity[]>([]);
  const [zoom, setZoom] = useState(4);
  const [center, setCenter] = useState({ lng: 0, lat: 20 });
  const [entities, setEntities] = useState<SpatialEntity[]>([]);
  const orgId = useAuthStore((s) => s.currentOrganizationId);

  // Dynamic MapLibre import
  useEffect(() => {
    if (!mapContainerRef.current) return;

    let map: unknown;

    const initMap = async () => {
      try {
        const maplibregl = await import('maplibre-gl');

        // Wait one frame to ensure container has settled its final size
        await new Promise((resolve) => requestAnimationFrame(resolve));

        map = new maplibregl.default.Map({
          container: mapContainerRef.current!,
          style: BASEMAP_STYLES[basemap],
          center: [0, 20],
          zoom: 2,
          attributionControl: false,
        });

        mapRef.current = map;

        (map as { on: (event: string, cb: () => void) => void }).on('load', () => {
          setMapLoaded(true);
        });

        // Use ResizeObserver to catch container size changes reliably
        const resizeObserver = new ResizeObserver(() => {
          (map as { resize: () => void })?.resize?.();
        });
        if (mapContainerRef.current) {
          resizeObserver.observe(mapContainerRef.current);
        }

        // Also listen for window resize
        const handleResize = () => {
          (map as { resize: () => void })?.resize?.();
        };
        window.addEventListener('resize', handleResize);

        (map as { on: (event: string, cb: () => void) => void }).on('move', () => {
          const m = map as { getZoom: () => number; getCenter: () => { lng: number; lat: number } };
          setZoom(Math.round(m.getZoom() * 10) / 10);
          setCenter(m.getCenter());
        });
      } catch (err) {
        console.error('MapLibre failed to load:', err);
      }
    };

    initMap();

    return () => {
      if (map) (map as { remove: () => void }).remove();
    };
  }, []);

  // Load spatial entities
  useEffect(() => {
    if (!orgId || !mapLoaded) return;

    const loadEntities = async () => {
      try {
        const data = await get<SpatialEntity[]>(
          `/organizations/${orgId}/spatial/bbox?minLon=-180&minLat=-90&maxLon=180&maxLat=90`,
        );
        setEntities(data || []);

        if (!mapRef.current) return;
        const maplibregl = await import('maplibre-gl');
        const map = mapRef.current as {
          addSource: (id: string, source: unknown) => void;
          addLayer: (layer: unknown) => void;
          getSource: (id: string) => unknown;
          on: (event: string, layer: string, cb: (e: unknown) => void) => void;
        };

        const geojsonData = {
          type: 'FeatureCollection' as const,
          features: data
            .filter((e) => e.longitude && e.latitude)
            .map((e) => ({
              type: 'Feature' as const,
              geometry: { type: 'Point' as const, coordinates: [e.longitude, e.latitude] },
              properties: { ...e, color: ENTITY_COLORS[e.entity_type] ?? '#64748b' },
            })),
        };

        map.addSource('entities', { type: 'geojson', data: geojsonData, cluster: true, clusterMaxZoom: 14, clusterRadius: 50 });

        map.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'entities',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': ['step', ['get', 'point_count'], '#0ea5e9', 10, '#f59e0b', 30, '#ef4444'],
            'circle-radius': ['step', ['get', 'point_count'], 20, 10, 30, 30, 40],
            'circle-opacity': 0.8,
          },
        });

        map.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'entities',
          filter: ['has', 'point_count'],
          layout: { 'text-field': '{point_count_abbreviated}', 'text-font': ['Open Sans Bold'], 'text-size': 12 },
          paint: { 'text-color': '#fff' },
        });

        map.addLayer({
          id: 'unclustered-point',
          type: 'circle',
          source: 'entities',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': ['get', 'color'],
            'circle-radius': 7,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#fff',
            'circle-opacity': 0.9,
          },
        });

        map.on('click', 'unclustered-point', (e: unknown) => {
          const event = e as { features?: Array<{ properties?: Record<string, unknown> }> };
          const props = event.features?.[0]?.properties;
          if (props) setSelectedEntity(props as SpatialEntity);
        });
      } catch (err) {
        console.error('Failed to load entities:', err);
      }
    };

    loadEntities();
  }, [orgId, mapLoaded]);

  const handleSearch = useCallback(async (q: string) => {
    setSearchQuery(q);
    if (!q.trim() || !orgId) { setSearchResults([]); return; }
    try {
      const results = await get<SpatialEntity[]>(`/organizations/${orgId}/spatial/search?q=${encodeURIComponent(q)}`);
      setSearchResults(results || []);
    } catch { setSearchResults([]); }
  }, [orgId]);

  const flyTo = useCallback((lng: number, lat: number, z = 14) => {
    if (!mapRef.current) return;
    (mapRef.current as { flyTo: (opts: unknown) => void }).flyTo({ center: [lng, lat], zoom: z, duration: 1200 });
    setSearchResults([]);
    setSearchQuery('');
  }, []);

  const changeBasemap = useCallback(async (style: BasemapStyle) => {
    setBasemap(style);
    if (!mapRef.current) return;
    (mapRef.current as { setStyle: (url: string) => void }).setStyle(BASEMAP_STYLES[style]);
  }, []);

  const zoomIn = () => {
    if (!mapRef.current) return;
    (mapRef.current as { zoomIn: () => void }).zoomIn();
  };

  const zoomOut = () => {
    if (!mapRef.current) return;
    (mapRef.current as { zoomOut: () => void }).zoomOut();
  };

  const resetNorth = () => {
    if (!mapRef.current) return;
    (mapRef.current as { resetNorthPitch: (opts: unknown) => void }).resetNorthPitch({ duration: 500 });
  };

  return (
    <div className="relative w-full flex-1 min-h-0 bg-slate-950 overflow-hidden">
      {/* Map container */}
      <div ref={mapContainerRef} className="absolute inset-0" />

      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 z-10">
          <div className="text-center">
            <Globe2 className="w-10 h-10 text-sky-500 animate-pulse mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Loading map...</p>
          </div>
        </div>
      )}

      {/* Top toolbar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search assets, wells, sites..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 bg-slate-900/90 backdrop-blur-md border-white/10 text-white placeholder:text-slate-500 shadow-lg"
          />
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-white/10 rounded-lg shadow-xl overflow-hidden z-20">
              {searchResults.slice(0, 8).map((r) => (
                <button
                  key={r.id}
                  onClick={() => { flyTo(r.longitude, r.latitude); setSelectedEntity(r); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-white/5 transition-colors"
                >
                  <div className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                    style={{ background: `${ENTITY_COLORS[r.entity_type]}20` }}>
                    <MapPin className="w-3 h-3" style={{ color: ENTITY_COLORS[r.entity_type] }} />
                  </div>
                  <div>
                    <p className="text-sm text-white">{r.name}</p>
                    <p className="text-xs text-slate-500 capitalize">{r.entity_type.replace(/_/g, ' ')}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Basemap switcher */}
        <div className="geo-toolbar">
          {(['dark', 'satellite', 'streets', 'terrain'] as BasemapStyle[]).map((style) => (
            <button
              key={style}
              onClick={() => changeBasemap(style)}
              className={cn('map-control-button text-xs px-2 py-1 capitalize', basemap === style && 'bg-sky-500/20 text-sky-400')}
            >
              {style}
            </button>
          ))}
        </div>

        {/* Layer panel toggle */}
        <Button
          size="sm"
          variant="outline"
          className={cn('bg-slate-900/90 border-white/10 text-white hover:bg-white/10 backdrop-blur-md shadow-lg', showLayers && 'bg-sky-500/20 border-sky-500/30 text-sky-400')}
          onClick={() => setShowLayers((p) => !p)}
        >
          <Layers className="w-4 h-4 mr-1.5" />
          Layers
        </Button>
      </div>

      {/* Zoom controls */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-1">
        <div className="geo-toolbar flex-col">
          <button onClick={zoomIn} className="map-control-button"><Plus className="w-4 h-4" /></button>
          <div className="w-full h-px bg-border" />
          <button onClick={zoomOut} className="map-control-button"><Minus className="w-4 h-4" /></button>
        </div>
        <div className="geo-toolbar mt-1">
          <button onClick={resetNorth} className="map-control-button"><Compass className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Status bar */}
      <div className="absolute bottom-4 left-4 z-10 flex items-center gap-3">
        <div className="bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-400 font-mono">
          {center.lat.toFixed(4)}, {center.lng.toFixed(4)} | Zoom {zoom}
        </div>
        <div className="bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-400">
          {entities.length} entities loaded
        </div>
      </div>

      {/* Entity info panel */}
      {selectedEntity && (
        <div className="absolute bottom-4 right-4 z-10 w-64 bg-slate-900 border border-white/10 rounded-xl shadow-xl p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: `${ENTITY_COLORS[selectedEntity.entity_type]}20` }}>
                <MapPin className="w-4 h-4" style={{ color: ENTITY_COLORS[selectedEntity.entity_type] }} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{selectedEntity.name}</p>
                <p className="text-xs text-slate-500 capitalize">{selectedEntity.entity_type.replace(/_/g, ' ')}</p>
              </div>
            </div>
            <button onClick={() => setSelectedEntity(null)} className="text-slate-500 hover:text-slate-300">
              <X className="w-4 h-4" />
            </button>
          </div>
          {selectedEntity.status && (
            <Badge className="text-xs border mb-2" style={{ background: `${ENTITY_COLORS[selectedEntity.entity_type]}10`, color: ENTITY_COLORS[selectedEntity.entity_type], borderColor: `${ENTITY_COLORS[selectedEntity.entity_type]}30` }}>
              {selectedEntity.status}
            </Badge>
          )}
          <div className="text-xs text-slate-500 font-mono">
            {selectedEntity.latitude.toFixed(6)}, {selectedEntity.longitude.toFixed(6)}
          </div>
        </div>
      )}

      {/* Layer panel sidebar */}
      {showLayers && (
        <div className="absolute top-16 right-4 z-10 w-72 bg-slate-900 border border-white/10 rounded-xl shadow-xl">
          <div className="flex items-center justify-between p-4 border-b border-white/5">
            <h3 className="text-sm font-semibold text-white">Layer Controls</h3>
            <button onClick={() => setShowLayers(false)} className="text-slate-500 hover:text-slate-300">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 space-y-2">
            {Object.entries(ENTITY_COLORS).map(([type, color]) => (
              <div key={type} className="layer-item">
                <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                <span className="text-sm text-slate-300 capitalize">{type.replace(/_/g, ' ')}s</span>
                <Badge className="ml-auto text-2xs bg-slate-800 text-slate-400 border-white/5">
                  {entities.filter((e) => e.entity_type === type).length}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
