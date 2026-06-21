"use client";

import React from 'react';
import { motion, Variants } from 'framer-motion';
import type { IntelligenceInsight } from '@/hooks/useIntelligence';
import { Target, ArrowRight, ShieldAlert, AlertCircle, Info, FileWarning, Fingerprint, TrendingUp } from 'lucide-react';

interface PriorityActionCenterProps {
  insights: IntelligenceInsight[];
}

export default function PriorityActionCenter({ insights }: PriorityActionCenterProps) {
  
  const getIconForType = (type: string) => {
    switch (type) {
      case 'critical': return ShieldAlert;
      case 'warning': return FileWarning;
      case 'success': return TrendingUp;
      case 'insight':
      default: return Info;
    }
  };

  const criticalActions = insights.map((insight) => {
    return {
      id: insight.id,
      location: insight.text.split('(')[0] || "Intelligence Event", // Extract some title out of the text
      type: insight.type.charAt(0).toUpperCase() + insight.type.slice(1),
      icon: getIconForType(insight.type),
      color: insight.color,
      bg: insight.bg,
      border: insight.border,
      issue: insight.text,
      action: insight.action,
      expectedImprovement: `Confidence: ${insight.confidence}%`
    };
  });

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="h-full flex flex-col relative rounded-[32px] p-6 lg:p-8 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-2xl overflow-hidden group">
      <div className="absolute top-0 right-0 size-96 bg-rose-500/5 blur-[120px] pointer-events-none group-hover:bg-rose-500/10 transition-colors duration-1000" />
      
      <div className="relative z-10 flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 tracking-tight">
            <Target className="size-6 text-rose-400" />
            Priority Action Center
          </h2>
          <p className="text-sm text-gray-400 mt-1 font-medium">Machine-recommended enforcement dispatches.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white transition-colors border border-white/10 rounded-full shadow-sm">
          View Master List <ArrowRight className="size-4" />
        </button>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10"
      >
        {criticalActions.map((action) => {
          const Icon = action.icon;
          return (
            <motion.div 
              variants={item}
              key={action.id} 
              whileHover={{ y: -8, scale: 1.02 }}
              className="group/card flex flex-col bg-gradient-to-b from-white/5 to-white/[0.02] border border-white/10 rounded-[24px] p-5 hover:bg-white/10 hover:border-white/20 transition-all shadow-lg hover:shadow-2xl cursor-pointer relative overflow-hidden"
            >
              {/* Subtle gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity" />
              
              <div className="relative z-10 flex items-center gap-3 mb-5">
                <div className={`p-2.5 rounded-xl ${action.bg} border ${action.border} shadow-inner`}>
                  <Icon className={`size-5 ${action.color}`} />
                </div>
                <div>
                  <div className={`text-[10px] font-bold uppercase tracking-wider ${action.color}`}>
                    {action.type}
                  </div>
                  <div className="text-xs text-gray-400 font-mono flex items-center gap-1">
                    <Fingerprint className="size-3" /> ID-{action.id}
                  </div>
                </div>
              </div>
              
              <h3 className="relative z-10 text-base font-bold text-white mb-4 line-clamp-2 min-h-[48px] leading-snug">
                {action.location}
              </h3>
              
              <div className="relative z-10 space-y-4 flex-1">
                <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                  <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Issue Context</div>
                  <p className="text-xs text-gray-300 leading-relaxed">{action.issue}</p>
                </div>
                <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                  <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider mb-1">Recommended Dispatch</div>
                  <p className="text-xs text-emerald-100 font-medium leading-relaxed">{action.action}</p>
                </div>
              </div>

              <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Expected Impact</span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-md border border-emerald-400/20">{action.expectedImprovement}</span>
                </div>
                <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/10 group-hover/card:bg-white text-sm font-bold text-white group-hover/card:text-black transition-all shadow-sm">
                  Execute Action
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
