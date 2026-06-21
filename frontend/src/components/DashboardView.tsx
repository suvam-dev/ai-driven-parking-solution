"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchHotspots, fetchSummaryStats } from '@/lib/api';
import { formatNumber, formatPercent } from '@/lib/utils';
import type { Hotspot, SummaryStats } from '@/lib/types';
import { GlassCard } from './ui/GlassCard';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { Button } from './ui/Button';
import { Map, FileText, AlertTriangle, Activity, MapPin, Clock } from 'lucide-react';

interface DashboardViewProps {
  setActiveView?: (view: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function DashboardView({ setActiveView }: DashboardViewProps = {}) {
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [topHotspots, setTopHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchSummaryStats(),
      fetchHotspots(5),
    ])
      .then(([summaryData, top5]) => {
        setStats(summaryData);
        setTopHotspots(top5);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Dashboard data fetch error:', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="relative min-h-screen w-full pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col gap-12">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center text-center max-w-3xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-medium tracking-wide mb-8">
          <span className="relative flex size-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
          </span>
          Spatial Clustering Active
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
          Urban Parking <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            Intelligence
          </span>
        </h1>
        
        <p className="text-lg text-gray-400 mb-10 max-w-xl">
          Detect illegal parking hotspots, quantify impact on traffic flow, and enable targeted enforcement across Bengaluru.
        </p>

        <div className="flex items-center gap-4">
          <Button size="lg" className="h-12 px-8 text-base" onClick={() => setActiveView?.('analysis')}>
            <Map className="mr-2 size-5" />
            Explore Map
          </Button>
          <Button variant="glass" size="lg" className="h-12 px-8 text-base" onClick={() => setActiveView?.('reports')}>
            <FileText className="mr-2 size-5" />
            Intelligence Report
          </Button>
        </div>
      </motion.div>

      {/* Bento Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6"
      >
        {/* Main Stat Card - Spans 2 cols */}
        <GlassCard gradient className="md:col-span-2 p-8 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-8">
            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-2xl">
              <Activity className="size-6" />
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm font-medium tracking-wide uppercase mb-2">Total Violations</div>
            <div className="text-5xl font-bold text-white tracking-tight">
              {loading || !stats ? "..." : <AnimatedNumber value={stats.totalViolations} />}
            </div>
            <p className="text-blue-400 text-sm mt-3 font-medium">Across {stats ? formatNumber(stats.totalHotspots) : "..."} unique spatial clusters</p>
          </div>
        </GlassCard>

        {/* Critical Zones */}
        <GlassCard className="p-8 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-8">
            <div className="p-3 bg-red-500/20 text-red-400 rounded-2xl">
              <AlertTriangle className="size-6" />
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm font-medium tracking-wide uppercase mb-2">Critical Zones</div>
            <div className="text-4xl font-bold text-red-400 tracking-tight">
              {loading || !stats ? "..." : <AnimatedNumber value={stats.criticalHotspots} />}
            </div>
            <p className="text-gray-500 text-sm mt-3">Rank 1-20 Impact</p>
          </div>
        </GlassCard>

        {/* Avg Impact Score */}
        <GlassCard className="p-8 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-8">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl">
              <Activity className="size-6" />
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm font-medium tracking-wide uppercase mb-2">Avg Impact</div>
            <div className="text-4xl font-bold text-white tracking-tight">
              {loading || !stats ? "..." : formatPercent(stats.avgImpactScore)}
            </div>
            <p className="text-gray-500 text-sm mt-3">Composite scoring</p>
          </div>
        </GlassCard>

        {/* Top Hotspots List - Spans 2 cols */}
        <GlassCard className="md:col-span-2 lg:col-span-4 p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Top Critical Corridors</h3>
            <Button variant="ghost" size="sm" onClick={() => setActiveView?.('analysis')}>
              View all
            </Button>
          </div>
          
          <div className="space-y-1">
            {loading ? (
              <div className="h-32 flex items-center justify-center text-gray-500">Loading corridors...</div>
            ) : topHotspots.map((hotspot) => (
              <div key={hotspot.cluster_id} className="group flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-white/5" onClick={() => setActiveView?.('analysis')}>
                <div className="flex items-center gap-4">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 font-bold">
                    #{hotspot.impact_rank}
                  </div>
                  <div>
                    <h4 className="text-white font-medium group-hover:text-blue-400 transition-colors">{hotspot.representative_junction_name}</h4>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1"><MapPin className="size-3" /> {hotspot.centroid_lat.toFixed(4)}, {hotspot.centroid_lng.toFixed(4)}</span>
                      <span className="flex items-center gap-1"><Clock className="size-3" /> {hotspot.recurrence_days} days active</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">{formatNumber(hotspot.violation_count)}</div>
                  <div className="text-xs text-gray-500">Violations</div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
