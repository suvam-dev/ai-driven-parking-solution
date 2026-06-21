"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchHotspots } from '@/lib/api';
import type { Hotspot } from '@/lib/types';
import { useIntelligence } from '@/hooks/useIntelligence';

import ExecutiveSummary from './intelligence/ExecutiveSummary';
import AIInsightsFeed from './intelligence/AIInsightsFeed';
import TrendAnalysis from './intelligence/TrendAnalysis';
import EmergingHotspots from './intelligence/EmergingHotspots';
import PriorityActionCenter from './intelligence/PriorityActionCenter';
import RegionalIntelligence from './intelligence/RegionalIntelligence';

export default function IntelligenceView() {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loadingHotspots, setLoadingHotspots] = useState(true);
  const { overview, trends, regions, insights, loading: loadingInt } = useIntelligence();

  useEffect(() => {
    fetchHotspots()
      .then((data) => {
        setHotspots(data);
        setLoadingHotspots(false);
      })
      .catch((err) => {
        console.error("Error fetching hotspots for intelligence view: ", err);
        setLoadingHotspots(false);
      });
  }, []);

  const isLoading = loadingHotspots || loadingInt;

  return (
    <div className="min-h-screen w-full bg-[#0a0a0a] text-white pt-24 pb-12 px-6 sm:px-12 md:px-24">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto mb-10"
      >
        <h1 className="text-3xl font-bold tracking-tight mb-2">Decision Intelligence</h1>
        <p className="text-gray-400">Data-driven analysis and enforcement recommendations.</p>
      </motion.div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="size-8 animate-spin rounded-full border-4 border-white/10 border-t-emerald-500" />
            <p className="text-sm text-gray-400 font-medium">Processing intelligence feeds...</p>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Section 1 & 2: Exec Summary & AI Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {overview && <ExecutiveSummary overview={overview} hotspots={hotspots} />}
            </div>
            <div className="lg:col-span-1">
              <AIInsightsFeed insights={insights} />
            </div>
          </div>

          {/* Section 3 & 4: Trend Analysis & Emerging Hotspots */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <TrendAnalysis trends={trends} />
            </div>
            <div className="lg:col-span-1">
              <EmergingHotspots hotspots={hotspots} />
            </div>
          </div>

          {/* Section 5 & 6: Priority Action Center & Regional Intelligence */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <PriorityActionCenter insights={insights} />
            </div>
            <div className="xl:col-span-1">
              <RegionalIntelligence regions={regions} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
