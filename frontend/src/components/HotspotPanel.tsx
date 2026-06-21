"use client";

import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Activity, MapPin, Clock } from 'lucide-react';
import { getSeverityColor, formatNumber, formatScore, vehicleTypeLabel, vehicleTypeColor } from '@/lib/utils';
import { fetchHotspotDetail, fetchViolations } from '@/lib/api';
import type { Hotspot, Violation } from '@/lib/types';
import { GlassCard } from './ui/GlassCard';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface HotspotPanelProps {
  clusterId: number;
  onClose: () => void;
}

export default function HotspotPanel({ clusterId, onClose }: HotspotPanelProps) {
  const [details, setDetails] = useState<Hotspot | null>(null);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(15);

  useEffect(() => {
    setLoading(true);
    setVisibleCount(15);

    const fetchDetails = fetch(`https://event-driven-congestion-updated.vercel.app/api/hotspots/${clusterId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load details");
        return res.json();
      });

    const fetchViolations = fetch(`https://event-driven-congestion-updated.vercel.app/api/hotspots/${clusterId}/violations?limit=250`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load violations");
        return res.json();
      });

    Promise.all([fetchDetails, fetchViolations])
      .then(([detailsData, violationsData]) => {
        setDetails(detailsData);
        setViolations(violationsData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [clusterId]);

  const getVehicleStats = () => {
    const stats: Record<string, number> = {};
    violations.forEach(v => {
      const type = v.vehicle_type_clean || 'other';
      stats[type] = (stats[type] || 0) + 1;
    });
    return stats;
  };

  const vehicleStats = getVehicleStats();
  const totalViolations = violations.length || 1;
  const vehicleEntries = Object.entries(vehicleStats).sort((a, b) => b[1] - a[1]);

  const DonutChart = () => {
    const size = 100;
    const strokeWidth = 14;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    let accumulated = 0;

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {vehicleEntries.map(([type, count]) => {
          const pct = count / totalViolations;
          const dashArray = `${pct * circumference} ${circumference}`;
          const dashOffset = -accumulated * circumference;
          accumulated += pct;
          return (
            <circle
              key={type}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={vehicleTypeColor(type)}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-500 ease-out"
            />
          );
        })}
      </svg>
    );
  };

  return (
    <GlassCard className="flex flex-col h-full overflow-hidden bg-white/90 border-gray-200 backdrop-blur-2xl">
      {/* Header */}
      <div className="flex items-start justify-between p-6 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-3 mb-2">
            {details && (
              <Badge variant={details.impact_rank <= 20 ? 'critical' : details.impact_rank <= 100 ? 'high' : 'medium'}>
                Rank #{details.impact_rank}
              </Badge>
            )}
            <span className="text-xs font-bold text-gray-400">
              CLUSTER #{clusterId}
            </span>
          </div>
          <h2 className="text-xl font-bold text-black pr-4 leading-tight">
            {loading ? 'Loading...' : details?.representative_junction_name}
          </h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0 -mr-2">
          <X className="size-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
        {loading ? (
          <div className="flex justify-center p-8 text-gray-500 text-sm">Loading intelligence...</div>
        ) : details ? (
          <>
            {/* Impact Metric */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm">
                <div className="text-xs font-medium text-gray-500 mb-1">Impact Score</div>
                <div className="text-2xl font-bold text-black">{formatScore(details.impact_score)}<span className="text-base text-gray-400">%</span></div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm">
                <div className="text-xs font-medium text-gray-500 mb-1">Active Window</div>
                <div className="text-2xl font-bold text-black">{details.recurrence_days}<span className="text-base text-gray-400">d</span></div>
              </div>
            </div>

            {/* Vehicle Demographics */}
            <div>
              <h3 className="text-sm font-semibold text-black mb-4">Vehicle Demographics</h3>
              <div className="flex items-center gap-6 p-4 rounded-2xl bg-white border border-gray-200 shadow-sm">
                <DonutChart />
                <div className="flex-1 space-y-3">
                  {vehicleEntries.slice(0, 3).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full" style={{ backgroundColor: vehicleTypeColor(type) }} />
                        <span className="text-xs font-medium text-gray-600">{vehicleTypeLabel(type)}</span>
                      </div>
                      <span className="text-xs font-bold text-black">{formatNumber(count)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dispatch Action */}
            <Button className="w-full h-12 text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-black">
              Dispatch Enforcement Unit
            </Button>

            {/* Recent Violations Feed */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-black">Live Camera Feed</h3>
                <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                  <span className="relative flex size-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full size-1.5 bg-emerald-500"></span></span>
                  Live
                </span>
              </div>
              
              <div className="space-y-2">
                {violations.slice(0, visibleCount).map((v) => (
                  <div key={v.id} className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-gray-50" style={{ color: vehicleTypeColor(v.vehicle_type_clean || '') }}>
                        <Activity className="size-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-black tracking-widest">{v.id ? v.id.slice(0, 8).toUpperCase() : "UNKNOWN"}</div>
                        <div className="text-[10px] text-gray-500 uppercase tracking-wide">{vehicleTypeLabel(v.vehicle_type_clean || '')}</div>
                      </div>
                    </div>
                    <div className="text-[10px] font-medium text-gray-400">
                      {new Date(v.created_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))}
              </div>
              {visibleCount < violations.length && (
                <Button variant="ghost" className="w-full mt-2 text-xs" onClick={() => setVisibleCount(v => v + 15)}>
                  Load more activity
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="text-gray-500 text-sm text-center">Failed to load details.</div>
        )}
      </div>
    </GlassCard>
  );
}
