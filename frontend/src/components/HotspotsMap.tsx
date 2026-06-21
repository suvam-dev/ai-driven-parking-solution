"use client";

import React from 'react';

interface HotspotsMapProps {
  onSelectHotspot: (clusterId: number) => void;
  selectedClusterId: number | null;
}

export default function HotspotsMap({ onSelectHotspot, selectedClusterId }: HotspotsMapProps) {
  return (
    <div className="absolute inset-0 w-full h-full bg-black">
      <iframe 
        src="/08_cluster_map.html" 
        className="w-full h-full border-none pointer-events-auto"
        title="DBSCAN Cluster Map"
      />
      <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-4 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl pointer-events-none">
        <span className="relative flex size-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
        </span>
        Live DBSCAN Heatmap
      </div>
    </div>
  );
}
