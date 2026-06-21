"use client";

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchHotspots } from '@/lib/api';
import { formatNumber, formatScore, getSeverityColor } from '@/lib/utils';
import type { Hotspot } from '@/lib/types';
import HotspotPanel from './HotspotPanel';
import { GlassCard } from './ui/GlassCard';
import { Badge } from './ui/Badge';
import { Search, MapPin, Clock } from 'lucide-react';

const HotspotsMap = dynamic(() => import('./HotspotsMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-4">
        <div className="size-8 animate-spin rounded-full border-4 border-white/10 border-t-emerald-500" />
        <p className="text-sm text-gray-400 font-medium">Loading geospatial data...</p>
      </div>
    </div>
  )
});

type SeverityFilter = 'all' | 'critical' | 'high' | 'medium';

export default function AnalysisView() {
  const [allHotspots, setAllHotspots] = useState<Hotspot[]>([]);
  const [selectedClusterId, setSelectedClusterId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');

  useEffect(() => {
    fetchHotspots()
      .then((data) => {
        setAllHotspots(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching hotspots: ", err);
        setLoading(false);
      });
  }, []);

  const filteredHotspots = useMemo(() => {
    let result = allHotspots;
    if (severityFilter === 'critical') result = result.filter((h) => h.impact_rank <= 20);
    else if (severityFilter === 'high') result = result.filter((h) => h.impact_rank > 20 && h.impact_rank <= 100);
    else if (severityFilter === 'medium') result = result.filter((h) => h.impact_rank > 100);
    
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((h) => h.representative_junction_name.toLowerCase().includes(q));
    }
    
    return [...result].sort((a, b) => b.impact_score - a.impact_score);
  }, [allHotspots, severityFilter, searchQuery]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      {/* Full screen map background */}
      <HotspotsMap
        onSelectHotspot={(cid) => setSelectedClusterId(cid)}
        selectedClusterId={selectedClusterId}
      />

      {/* Floating Left Sidebar - Hotspots List */}
      <div className="absolute top-24 bottom-6 left-6 w-[380px] pointer-events-none z-10 flex flex-col">
        <GlassCard className="flex flex-col h-full pointer-events-auto overflow-hidden bg-white/90 border-gray-200 shadow-xl backdrop-blur-2xl">
          {/* Sidebar Header */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-black mb-1">Targeted Zones</h2>
            <p className="text-xs text-gray-600 mb-5">{filteredHotspots.length} active spatial clusters</p>
            
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search junction name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl pl-9 pr-4 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all shadow-sm"
              />
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
              {(['all', 'critical', 'high', 'medium'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setSeverityFilter(f)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
                    severityFilter === f 
                      ? 'bg-black border-black text-white' 
                      : 'bg-transparent border-gray-300 text-gray-600 hover:text-gray-900 hover:border-gray-400'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-2">
            {loading ? (
              <div className="flex justify-center p-8 text-gray-500 text-sm">Loading zones...</div>
            ) : (
              filteredHotspots.map((hotspot) => {
                const isSelected = selectedClusterId === hotspot.cluster_id;
                
                return (
                  <div
                    key={hotspot.cluster_id}
                    onClick={() => setSelectedClusterId(hotspot.cluster_id)}
                    className={`group cursor-pointer rounded-2xl p-4 transition-all duration-300 border ${
                      isSelected 
                        ? 'bg-emerald-50 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                        : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-200 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={hotspot.impact_rank <= 20 ? 'critical' : hotspot.impact_rank <= 100 ? 'high' : 'medium'}>
                        Rank #{hotspot.impact_rank}
                      </Badge>
                      <span className="text-xs font-bold text-gray-600">{formatScore(hotspot.impact_score)}% impact</span>
                    </div>
                    <h4 className="text-sm font-semibold text-black mb-3 line-clamp-1 group-hover:text-emerald-600 transition-colors">
                      {hotspot.representative_junction_name}
                    </h4>
                    <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                      <span className="flex items-center gap-1.5"><MapPin className="size-3" /> {formatNumber(hotspot.violation_count)} violations</span>
                      <span className="flex items-center gap-1.5"><Clock className="size-3" /> {hotspot.recurrence_days}d active</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </GlassCard>
      </div>

      {/* Floating Right Sidebar - Detail Panel */}
      <AnimatePresence>
        {selectedClusterId !== null && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute top-24 bottom-6 right-6 w-[400px] z-20 pointer-events-none"
          >
            <div className="pointer-events-auto h-full shadow-2xl">
              <HotspotPanel
                clusterId={selectedClusterId}
                onClose={() => setSelectedClusterId(null)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
