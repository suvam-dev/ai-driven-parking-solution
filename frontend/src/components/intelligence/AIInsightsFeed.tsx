"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { IntelligenceInsight } from '@/hooks/useIntelligence';
import { Sparkles, AlertTriangle, TrendingUp, ChevronRight, Focus, ShieldAlert, FileWarning, Info } from 'lucide-react';

interface AIInsightsFeedProps {
  insights: IntelligenceInsight[];
}

export default function AIInsightsFeed({ insights }: AIInsightsFeedProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'critical': return ShieldAlert;
      case 'warning': return FileWarning;
      case 'success': return TrendingUp;
      case 'insight':
      default: return Info;
    }
  };

  return (
    <div className="h-full flex flex-col relative rounded-[32px] p-6 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-2xl overflow-hidden group">
      <div className="absolute top-0 right-0 size-64 bg-white/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-white/10 transition-colors duration-1000" />
      
      <h2 className="relative z-10 text-xl font-bold text-white mb-6 flex items-center gap-2">
        <div className="relative flex items-center justify-center">
          <Sparkles className="size-5 text-indigo-400 absolute animate-ping opacity-50" />
          <Sparkles className="size-5 text-indigo-400 relative z-10" />
        </div>
        Live Intelligence
      </h2>

      <div className="relative z-10 space-y-3 flex-1">
        <AnimatePresence>
          {insights.map((insight, i) => {
            const Icon = getIconForType(insight.type);
            const isHovered = hoveredId === insight.id;

            return (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1, type: 'spring', stiffness: 300, damping: 24 }}
                onMouseEnter={() => setHoveredId(insight.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`relative p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/5 cursor-pointer transition-all duration-300 ${
                  isHovered ? `shadow-lg border-white/10 bg-white/5` : ''
                }`}
              >
                {/* Subtle left border indicator */}
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full transition-all duration-300 ${insight.bg} ${isHovered ? 'h-full' : 'h-1/2'}`} />
                
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl ${insight.bg} border ${insight.border} shadow-inner shrink-0`}>
                    <Icon className={`size-4 ${insight.color}`} />
                  </div>
                  
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm text-gray-200 font-medium leading-relaxed mb-2">
                      {insight.text}
                    </p>
                    
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="flex items-center gap-1 mt-2 mb-3 text-xs font-semibold text-white/80 group-hover:text-white transition-colors">
                            {insight.action} <ChevronRight className="size-3 mt-0.5" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                      <span className="text-gray-500">{insight.time}</span>
                      <span className={insight.color}>{insight.confidence}% Confidence</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
