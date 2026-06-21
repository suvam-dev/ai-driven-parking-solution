'use client';

import React from 'react';

interface HotspotsMapProps {
  onSelectHotspot: (clusterId: number) => void;
  selectedClusterId: number | null;
}

export default function HotspotsMap({ onSelectHotspot, selectedClusterId }: HotspotsMapProps) {
  return (
    <div style={{ position: 'relative', width: '100%', height: 'calc(100vh - 200px)', minHeight: '600px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.1)', background: '#fff' }}>
      <iframe 
        src="/08_cluster_map.html" 
        style={{ width: '100%', height: '100%', border: 'none' }}
        title="DBSCAN Cluster Map"
      />
      {/* Dark overlay title to match the dark theme */}
      <div style={{
        position: 'absolute', top: '12px', right: '12px', zIndex: 1000,
        background: 'rgba(14, 19, 31, 0.9)', backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
        padding: '8px 14px', color: '#fff', fontSize: '12px', fontWeight: '700',
        display: 'flex', alignItems: 'center', gap: '8px'
      }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }}></span>
        Raw DBSCAN Cluster Map (Folium)
      </div>
    </div>
  );
}
