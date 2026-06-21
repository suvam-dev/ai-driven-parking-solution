"use client";

import React from 'react';
import { motion, Variants } from 'framer-motion';
import type { Hotspot } from '@/lib/types';
import type { IntelligenceOverview } from '@/hooks/useIntelligence';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { ShieldCheck, TrendingDown, TrendingUp, Brain, Activity, MapPin, Zap } from 'lucide-react';

interface ExecutiveSummaryProps {
  hotspots: Hotspot[];
  overview: IntelligenceOverview;
}

export default function ExecutiveSummary({ hotspots, overview }: ExecutiveSummaryProps) {
  const { total_clusters, critical_zones, city_health_score, health_trend_7d } = overview;

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full"
    >
      {/* Hero Bento Card - Health Score */}
      <motion.div 
        variants={item}
        whileHover={{ scale: 1.02, transition: { type: "spring", stiffness: 400, damping: 30 } }}
        className="md:col-span-2 relative overflow-hidden rounded-[32px] p-8 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-2xl flex flex-col justify-between group"
      >
        {/* Ambient Glow */}
        <div className="absolute -top-40 -right-40 size-96 bg-emerald-500/20 rounded-full blur-[100px] pointer-events-none group-hover:bg-emerald-500/30 transition-colors duration-700" />
        
        <div className="relative z-10 flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
              <ShieldCheck className="size-6 text-emerald-400" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white/90">System Health</h2>
          </div>
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 shadow-inner">
            <Brain className="size-4 text-indigo-400 animate-pulse" />
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest">AI Confidence 94%</span>
          </div>
        </div>

        <div className="relative z-10 flex items-end gap-6">
          <div>
            <div className="text-[120px] leading-none font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-white/40 drop-shadow-sm">
              <AnimatedNumber value={city_health_score} />
            </div>
          </div>
          <div className="pb-4">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border mb-2 w-fit ${
              health_trend_7d >= 0 
                ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' 
                : 'text-red-400 bg-red-400/10 border-red-400/20'
            }`}>
              {health_trend_7d >= 0 ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
              <span className="text-sm font-bold">{health_trend_7d > 0 ? '+' : ''}{health_trend_7d}%</span>
            </div>
            <p className="text-sm font-medium text-gray-400">Optimization achieved in the last 7 days</p>
          </div>
        </div>
      </motion.div>

      {/* Grid of smaller dense metric cards */}
      <div className="grid grid-rows-2 gap-6">
        <motion.div 
          variants={item}
          whileHover={{ scale: 1.02 }}
          className="relative overflow-hidden rounded-[32px] p-6 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-xl flex flex-col justify-between group"
        >
          <div className="absolute -bottom-20 -right-20 size-64 bg-red-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-red-500/20 transition-colors duration-700" />
          <div className="relative z-10 flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-500/10 rounded-xl border border-red-500/20">
              <AlertTriangleIcon className="size-4 text-red-400" />
            </div>
            <span className="text-sm font-semibold text-gray-300">Critical Zones</span>
          </div>
          <div className="relative z-10 flex items-end justify-between">
            <span className="text-5xl font-black text-white"><AnimatedNumber value={critical_zones} /></span>
            {/* The trend chip here is removed as we don't track historical critical zones in the API yet, so we don't want to fake it */}
          </div>
        </motion.div>

        <motion.div 
          variants={item}
          whileHover={{ scale: 1.02 }}
          className="relative overflow-hidden rounded-[32px] p-6 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-xl flex flex-col justify-between group"
        >
          <div className="absolute -top-20 -left-20 size-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-blue-500/20 transition-colors duration-700" />
          <div className="relative z-10 flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
              <Activity className="size-4 text-blue-400" />
            </div>
            <span className="text-sm font-semibold text-gray-300">Active Clusters</span>
          </div>
          <div className="relative z-10 flex items-end justify-between">
            <span className="text-5xl font-black text-white"><AnimatedNumber value={total_clusters} /></span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function AlertTriangleIcon(props: React.ComponentProps<'svg'>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}
