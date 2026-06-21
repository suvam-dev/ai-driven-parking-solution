"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { IntelligenceRegion } from '@/hooks/useIntelligence';
import { Map, TrendingDown, TrendingUp, Maximize2 } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface RegionalIntelligenceProps {
  regions: IntelligenceRegion[];
}

export default function RegionalIntelligence({ regions }: RegionalIntelligenceProps) {
  const [activeRegion, setActiveRegion] = useState<string | null>(null);

  // Fallback to empty if not loaded yet
  const displayRegions = regions.length > 0 ? regions : [];

  return (
    <div className="h-full flex flex-col relative rounded-[32px] p-6 lg:p-8 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-2xl overflow-hidden group">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-cyan-500/5 blur-[150px] pointer-events-none group-hover:bg-cyan-500/10 transition-colors duration-1000" />
      
      <div className="relative z-10 flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2 tracking-tight">
            <Map className="size-5 text-cyan-400" />
            Regional Topology
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-medium">Risk distribution across geographic vectors.</p>
        </div>
        <button className="p-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors text-white">
          <Maximize2 className="size-4" />
        </button>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6 flex-1">
        {/* Radar Chart */}
        <div className="w-full h-[250px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={displayRegions}>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 'bold' }} 
              />
              <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
              <Radar 
                name="Risk Score" 
                dataKey="score" 
                stroke="#22d3ee" 
                strokeWidth={2}
                fill="url(#colorCyan)" 
                fillOpacity={0.6} 
              />
              <defs>
                <linearGradient id="colorCyan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Region List */}
        <div className="w-full space-y-3 relative">
          {[...displayRegions].sort((a,b) => b.score - a.score).map((region) => {
            const isActive = activeRegion === region.subject;
            return (
              <motion.div 
                key={region.subject} 
                onMouseEnter={() => setActiveRegion(region.subject)}
                onMouseLeave={() => setActiveRegion(null)}
                layout
                className={`relative overflow-hidden flex flex-col p-4 rounded-2xl border transition-all duration-300 cursor-default ${
                  isActive ? 'bg-cyan-500/10 border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.15)]' : 'bg-white/5 border-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`size-2 rounded-full ${isActive ? 'bg-cyan-400 animate-pulse' : 'bg-gray-600'}`} />
                    <div>
                      <div className="text-sm font-bold text-white tracking-tight">{region.subject} Zone</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-xs font-mono text-gray-400">Score: <span className="text-white font-bold">{region.score}</span></div>
                    <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md border ${
                      region.trend > 0 
                        ? 'text-red-400 bg-red-400/10 border-red-400/20' 
                        : 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                    }`}>
                      {region.trend > 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                      {Math.abs(region.trend)}%
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="text-xs text-cyan-100/70 leading-relaxed border-t border-cyan-500/20 pt-3"
                    >
                      {region.insight}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
