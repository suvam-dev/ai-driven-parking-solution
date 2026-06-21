"use client";

import React from 'react';
import { motion } from 'framer-motion';
import type { Hotspot } from '@/lib/types';
import { TrendingUp, MoveRight, Radar } from 'lucide-react';

interface EmergingHotspotsProps {
  hotspots: Hotspot[];
}

export default function EmergingHotspots({ hotspots }: EmergingHotspotsProps) {
  // Simulate emerging hotspots by taking mid-tier hotspots that have high recurrence days
  const emerging = hotspots
    .filter(h => h.impact_rank > 20 && h.recurrence_days > 14)
    .sort((a, b) => b.recurrence_days - a.recurrence_days)
    .slice(0, 4);

  return (
    <div className="h-full flex flex-col relative rounded-[32px] p-6 lg:p-8 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-2xl overflow-hidden group">
      <div className="absolute -bottom-32 -left-32 size-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-purple-500/20 transition-colors duration-1000" />

      <div className="relative z-10 flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="size-5 text-purple-400" />
            Emerging Threats
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-medium">Predictive rank escalation over 7 days.</p>
        </div>
        <div className="p-2 bg-purple-500/10 rounded-full border border-purple-500/20">
          <Radar className="size-4 text-purple-400 animate-pulse" />
        </div>
      </div>

      <div className="relative z-10 space-y-4 flex-1">
        {emerging.map((hotspot, i) => {
          const projectedRank = Math.max(1, hotspot.impact_rank - Math.floor(hotspot.recurrence_days / 2));
          
          return (
            <motion.div 
              key={hotspot.cluster_id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, type: "spring", stiffness: 200, damping: 20 }}
              whileHover={{ scale: 1.02 }}
              className="relative p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group/item cursor-default"
            >
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-bold text-white line-clamp-1 pr-2 tracking-tight">
                  {hotspot.representative_junction_name}
                </h4>
              </div>
              
              <div className="flex items-center w-full mt-2">
                {/* Current Node */}
                <div className="flex flex-col items-center">
                  <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Current</div>
                  <div className="size-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-sm font-bold text-gray-300">
                    #{hotspot.impact_rank}
                  </div>
                </div>

                {/* Pipeline connection */}
                <div className="flex-1 relative mx-4 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full h-px bg-gradient-to-r from-white/10 via-purple-500/50 to-white/10" />
                  </div>
                  <motion.div 
                    animate={{ x: [-20, 20], opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="absolute"
                  >
                    <MoveRight className="size-4 text-purple-400" />
                  </motion.div>
                </div>

                {/* Projected Node */}
                <div className="flex flex-col items-center">
                  <div className="text-[10px] text-purple-400 font-bold uppercase tracking-wider mb-1">Projected</div>
                  <div className="relative size-10 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-sm font-bold text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                    <div className="absolute inset-0 rounded-full bg-purple-500/20 animate-ping" />
                    #{projectedRank}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
