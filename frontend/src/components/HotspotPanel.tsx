'use client';

import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Truck, Car, Info, Clock, Shield, MapPin } from 'lucide-react';
import { getSeverityColor, getSeverityLabel, getSeverityBg, formatNumber, formatPercent, formatScore, vehicleTypeLabel, vehicleTypeColor } from '@/lib/utils';
import type { Hotspot, Violation } from '@/lib/types';

interface HotspotPanelProps {
  clusterId: number;
  onClose: () => void;
}

export default function HotspotPanel({ clusterId, onClose }: HotspotPanelProps) {
  const [details, setDetails] = useState<Hotspot | null>(null);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(20);
  const [slideIn, setSlideIn] = useState(false);

  useEffect(() => {
    // Trigger slide-in animation
    requestAnimationFrame(() => setSlideIn(true));
    return () => setSlideIn(false);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setVisibleCount(20);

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
        setError(err.message);
        setLoading(false);
      });
  }, [clusterId]);

  // Aggregate vehicle type counts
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

  // Donut chart SVG generation
  const DonutChart = () => {
    const size = 120;
    const strokeWidth = 18;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    let accumulated = 0;

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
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
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          );
        })}
        {/* Center text */}
        <text
          x={size / 2}
          y={size / 2 - 4}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#fff"
          fontSize="18"
          fontWeight="800"
          style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}
        >
          {vehicleEntries.length}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 14}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#64748b"
          fontSize="9"
          style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}
        >
          types
        </text>
      </svg>
    );
  };

  return (
    <div style={{
      width: '420px',
      height: '100%',
      backgroundColor: '#0b0f19',
      borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      flexDirection: 'column',
      color: '#f8fafc',
      zIndex: 10,
      overflow: 'hidden',
      transform: slideIn ? 'translateX(0)' : 'translateX(100%)',
      transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(255,255,255,0.02)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={18} color="#ef4444" />
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700' }}>Hotspot Analysis</h3>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#94a3b8',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; }}
          onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#94a3b8'; }}
        >
          <X size={16} />
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', color: '#94a3b8' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#3b82f6', animation: 'spin 1s linear infinite' }} />
          <span style={{ fontSize: '13px' }}>Analyzing cluster #{clusterId}...</span>
        </div>
      ) : error || !details ? (
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', padding: '20px', color: '#ef4444', textAlign: 'center', fontSize: '13px' }}>
          ⚠️ Failed to load diagnostics: {error || 'Record missing'}
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Junction Overview */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#fff', lineHeight: 1.3, flex: 1, paddingRight: '12px' }}>
                {details.representative_junction_name}
              </h4>
              <span style={{
                background: getSeverityBg(details.impact_rank),
                color: getSeverityColor(details.impact_rank),
                border: `1px solid ${getSeverityColor(details.impact_rank)}33`,
                padding: '4px 12px',
                borderRadius: '100px',
                fontSize: '11px',
                fontWeight: '700',
                whiteSpace: 'nowrap'
              }}>
                Rank #{details.impact_rank}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#64748b' }}>
              <MapPin size={12} />
              {details.centroid_lat.toFixed(5)}, {details.centroid_lng.toFixed(5)}
            </div>
          </div>

          {/* Key Score Meters */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div style={{ padding: '14px', background: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.12)', borderRadius: '10px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Impact Score</span>
              <span style={{ fontSize: '24px', fontWeight: '800', color: getSeverityColor(details.impact_rank) }}>
                {formatScore(details.impact_score)}%
              </span>
            </div>
            <div style={{ padding: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Total Violations</span>
              <span style={{ fontSize: '24px', fontWeight: '800', color: '#fff' }}>
                {formatNumber(details.violation_count, true)}
              </span>
            </div>
          </div>

          {/* Core Analytics Metrics List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { icon: <Clock size={14} />, label: 'Peak Hour Ratio', value: formatPercent(details.peak_hour_ratio) + ' of cases' },
              { icon: <Info size={14} />, label: 'Recurrence Frequency', value: `${details.recurrence_days} Active Days` },
              { icon: <Truck size={14} />, label: 'Vehicle Impact Score', value: `${(details.vehicle_weight_score * 100).toFixed(0)}% (weighted)` },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px' }}>
                <span style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>{item.icon} {item.label}</span>
                <span style={{ fontWeight: '600' }}>{item.value}</span>
              </div>
            ))}
          </div>

          {/* Vehicle Type Donut + Legend */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#cbd5e1', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Car size={14} /> Vehicle Distribution
            </h4>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <DonutChart />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                {vehicleEntries.map(([type, count]) => {
                  const pct = Math.round((count / totalViolations) * 100);
                  return (
                    <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: vehicleTypeColor(type), flexShrink: 0 }}></span>
                      <span style={{ color: '#94a3b8', flex: 1 }}>{vehicleTypeLabel(type)}</span>
                      <span style={{ fontWeight: '600', color: '#cbd5e1' }}>{count}</span>
                      <span style={{ color: '#64748b', minWidth: '32px', textAlign: 'right' }}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Enforcement Recommendation */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.06) 0%, rgba(245, 158, 11, 0.06) 100%)',
            border: `1px solid ${getSeverityColor(details.impact_rank)}22`,
            borderRadius: '10px',
            padding: '16px',
          }}>
            <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#cbd5e1', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Shield size={14} /> Enforcement Recommendation
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#94a3b8' }}>Severity Level</span>
                <span style={{
                  padding: '2px 10px', borderRadius: '100px', fontWeight: '700', fontSize: '11px',
                  background: getSeverityBg(details.impact_rank),
                  color: getSeverityColor(details.impact_rank),
                }}>
                  {getSeverityLabel(details.impact_rank)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#94a3b8' }}>Patrol Frequency</span>
                <span style={{ fontWeight: '600' }}>
                  {details.recurrence_days > 90 ? 'Daily' : details.recurrence_days > 30 ? '3x/week' : 'Weekly'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#94a3b8' }}>Peak Enforcement Window</span>
                <span style={{ fontWeight: '600' }}>
                  {details.peak_hour_ratio > 0.3 ? '8AM–10AM, 5PM–7PM' : details.peak_hour_ratio > 0.1 ? '5PM–7PM' : 'All-day monitoring'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#94a3b8' }}>Priority Action</span>
                <span style={{ fontWeight: '600', color: details.impact_rank <= 10 ? '#ef4444' : '#f59e0b' }}>
                  {details.impact_rank <= 10 ? '🚨 Immediate Dispatch' : details.impact_rank <= 50 ? '⚠️ Schedule Patrol' : '📋 Add to Queue'}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Violations list with Load More */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#cbd5e1', margin: '0 0 12px 0' }}>
              Recent Incidents ({violations.length})
            </h4>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              maxHeight: '280px',
              overflowY: 'auto',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '8px',
              padding: '6px'
            }}>
              {violations.slice(0, visibleCount).map((v, i) => (
                <div key={v.id || i} style={{
                  padding: '8px 10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '6px',
                  fontSize: '11px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <span style={{ fontWeight: '700', color: '#fff', display: 'block' }}>
                      {v.violation_type_clean.replace(/_/g, ' ').toUpperCase()}
                    </span>
                    <span style={{ color: '#64748b' }}>
                      {vehicleTypeLabel(v.vehicle_type_clean)} • {new Date(v.created_datetime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <span style={{
                    color: v.is_peak_hour ? '#f87171' : '#94a3b8',
                    fontSize: '9px',
                    fontWeight: '700',
                    background: v.is_peak_hour ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.04)',
                    padding: '2px 8px',
                    borderRadius: '4px'
                  }}>
                    {v.is_peak_hour ? 'PEAK' : 'OFF-PEAK'}
                  </span>
                </div>
              ))}
              {visibleCount < violations.length && (
                <button
                  onClick={() => setVisibleCount((c) => c + 20)}
                  style={{
                    background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)',
                    borderRadius: '6px', padding: '8px', color: '#3b82f6', fontSize: '11px',
                    fontWeight: '600', cursor: 'pointer', marginTop: '4px', transition: 'background 0.2s',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)')}
                >
                  Load More ({violations.length - visibleCount} remaining)
                </button>
              )}
            </div>
          </div>

        </div>
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
