"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendAreaChart } from '../ui/charts/TrendAreaChart';
import type { IntelligenceTrend } from '@/hooks/useIntelligence';
import { Activity, ArrowUpRight, BarChart3, Clock, Layers } from 'lucide-react';

interface TrendAnalysisProps {
  trends: IntelligenceTrend[];
}

export default function TrendAnalysis({ trends }: TrendAnalysisProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const daysMap = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  const requestedDays = daysMap[timeRange];
  
  // Real data from backend
  const trendData = trends.slice(-requestedDays).map(t => ({
    date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    violations: t.violations
  }));

  const latestValue = trendData.length > 0 ? trendData[trendData.length - 1].violations : 0;
  const oldestValue = trendData.length > 0 ? trendData[0].violations : 0;
  
  const percentChange = oldestValue > 0 
    ? (((latestValue - oldestValue) / oldestValue) * 100).toFixed(1) 
    : "0.0";
    
  const isPositive = parseFloat(percentChange) > 0;

  return (
    <div className="h-full flex flex-col relative rounded-[32px] p-6 lg:p-8 border border-white/10 bg-black/40 backdrop-blur-3xl shadow-2xl overflow-hidden group">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-64 bg-blue-500/5 blur-[120px] pointer-events-none group-hover:bg-blue-500/10 transition-colors duration-1000" />
      
      <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 tracking-tight">
            <Activity className="size-6 text-blue-400" />
            Network Trend Analysis
          </h2>
          <p className="text-sm text-gray-400 mt-1 font-medium">Machine-derived historical performance metrics.</p>
        </div>
        
        <div className="flex bg-black/50 backdrop-blur-md rounded-xl p-1 border border-white/10 shadow-inner">
          {(['7d', '30d', '90d', '1y'] as const).map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className="relative px-4 py-1.5 text-xs font-bold rounded-lg transition-all"
            >
              {timeRange === range && (
                <motion.div
                  layoutId="trend-range-indicator"
                  className="absolute inset-0 bg-white/10 border border-white/20 rounded-lg shadow-sm"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className={`relative z-10 ${timeRange === range ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}>
                {range.toUpperCase()}
              </span>
            </button>
          ))}
        </div>
      </div>
      
      <div className="relative z-10 flex flex-col lg:flex-row gap-8 flex-1">
        {/* Narrative Panel */}
        <div className="w-full lg:w-1/3 flex flex-col justify-center space-y-6">
          <motion.div 
            key={timeRange}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="size-4 text-gray-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Analysis Summary</h3>
            </div>
            <p className="text-sm text-white/90 leading-relaxed">
              Over the last <span className="font-bold text-white">{timeRange}</span>, the network has experienced a <span className={`font-bold ${isPositive ? 'text-rose-400' : 'text-emerald-400'}`}>{Math.abs(parseFloat(percentChange))}% {isPositive ? 'increase' : 'decrease'}</span> in parking violations. 
              Peak congestion correlates heavily with weekday evening hours.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Layers className="size-3 text-blue-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Peak Volume</span>
              </div>
              <div className="text-xl font-black text-white">{trendData.length > 0 ? Math.max(...trendData.map(d => d.violations)) : 0}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="size-3 text-blue-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Current</span>
              </div>
              <div className="text-xl font-black text-white">{latestValue}</div>
            </div>
          </div>
        </div>

        {/* Chart Panel */}
        <div className="w-full lg:w-2/3 min-h-[300px]">
          <TrendAreaChart data={trendData} height={300} />
        </div>
      </div>
    </div>
  );
}
