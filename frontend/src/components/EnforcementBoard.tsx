'use client';

import React, { useState, useEffect } from 'react';
import { fetchHotspots } from '@/lib/api';
import { formatNumber, formatPercent, formatScore, getSeverityColor, getSeverityBg, getSeverityLabel, vehicleTypeColor } from '@/lib/utils';
import type { Hotspot } from '@/lib/types';
import SkeletonLoader from './SkeletonLoader';

interface EnforcementBoardProps {
  onSelectHotspot?: (clusterId: number) => void;
}

export default function EnforcementBoard({ onSelectHotspot }: EnforcementBoardProps) {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [deployedIds, setDeployedIds] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchHotspots(100)
      .then((data) => {
        setHotspots(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load enforcement data:', err);
        setLoading(false);
      });
  }, []);

  const critical = hotspots.filter((h) => h.impact_rank <= 10);
  const high = hotspots.filter((h) => h.impact_rank > 10 && h.impact_rank <= 50);
  const monitor = hotspots.filter((h) => h.impact_rank > 50);

  const totalViolationsCovered = critical.reduce((s, h) => s + h.violation_count, 0) + high.reduce((s, h) => s + h.violation_count, 0);
  const totalAllViolations = hotspots.reduce((s, h) => s + h.violation_count, 0);

  const handleDeploy = (h: Hotspot) => {
    setDeployedIds((prev) => new Set(prev).add(h.cluster_id));
    setToast(`✅ Patrol team dispatched to ${h.representative_junction_name}`);
    setTimeout(() => setToast(null), 3000);
  };

  // Impact score arc gauge
  const ScoreGauge = ({ score, rank, size = 56 }: { score: number; rank: number; size?: number }) => {
    const strokeWidth = 5;
    const radius = (size - strokeWidth) / 2;
    const circumference = Math.PI * radius; // half circle
    const fillLength = score * circumference;
    const color = getSeverityColor(rank);

    return (
      <svg width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`}>
        {/* Background arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Fill arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${fillLength} ${circumference}`}
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
        <text x={size / 2} y={size / 2 - 2} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">
          {formatScore(score)}
        </text>
        <text x={size / 2} y={size / 2 + 10} textAnchor="middle" fill="#64748b" fontSize="8">
          score
        </text>
      </svg>
    );
  };

  // Hotspot card component
  const HotspotCard = ({ h }: { h: Hotspot }) => {
    const isDeployed = deployedIds.has(h.cluster_id);
    const color = getSeverityColor(h.impact_rank);

    return (
      <div
        style={{
          background: 'rgba(255,255,255,0.02)',
          border: `1px solid ${isDeployed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255,255,255,0.06)'}`,
          borderRadius: '12px',
          padding: '16px',
          transition: 'all 0.25s',
          cursor: 'pointer',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.borderColor = isDeployed ? 'rgba(16, 185, 129, 0.5)' : 'rgba(255,255,255,0.15)';
          e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.borderColor = isDeployed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255,255,255,0.06)';
          e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
        }}
        onClick={() => onSelectHotspot?.(h.cluster_id)}
      >
        {/* Header: rank badge + junction name */}
        <div style={{ display: 'flex', alignItems: 'start', gap: '10px', marginBottom: '12px' }}>
          <span style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '28px', height: '28px', borderRadius: '8px',
            background: getSeverityBg(h.impact_rank), color: color,
            fontSize: '11px', fontWeight: '800', flexShrink: 0,
          }}>
            #{h.impact_rank}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: '#fff', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {h.representative_junction_name}
            </h4>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              {h.centroid_lat.toFixed(4)}, {h.centroid_lng.toFixed(4)}
            </span>
          </div>
        </div>

        {/* Score gauge + stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
          <ScoreGauge score={h.impact_score} rank={h.impact_rank} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ color: '#94a3b8' }}>Violations</span>
              <span style={{ fontWeight: '700' }}>{formatNumber(h.violation_count, true)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ color: '#94a3b8' }}>Recurrence</span>
              <span style={{ fontWeight: '600' }}>{h.recurrence_days}d</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ color: '#94a3b8' }}>Peak Ratio</span>
              <span style={{ fontWeight: '600', color: h.peak_hour_ratio > 0.3 ? '#ef4444' : '#cbd5e1' }}>
                {formatPercent(h.peak_hour_ratio)}
              </span>
            </div>
          </div>
        </div>

        {/* Vehicle weight mini-bar */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '4px' }}>
            <span style={{ color: '#64748b' }}>Vehicle Weight Impact</span>
            <span style={{ fontWeight: '600', color: '#cbd5e1' }}>{(h.vehicle_weight_score * 100).toFixed(0)}%</span>
          </div>
          <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{
              width: `${h.vehicle_weight_score * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${vehicleTypeColor('two_wheeler')}, ${vehicleTypeColor('truck')})`,
              borderRadius: '2px',
              transition: 'width 0.5s ease',
            }}></div>
          </div>
        </div>

        {/* Deploy button */}
        <button
          onClick={(e) => { e.stopPropagation(); handleDeploy(h); }}
          disabled={isDeployed}
          style={{
            width: '100%', padding: '8px', borderRadius: '8px', fontSize: '11px', fontWeight: '700',
            border: 'none', cursor: isDeployed ? 'default' : 'pointer',
            background: isDeployed ? 'rgba(16, 185, 129, 0.1)' : `${color}20`,
            color: isDeployed ? '#10b981' : color,
            transition: 'all 0.2s',
          }}
        >
          {isDeployed ? '✓ Team Dispatched' : '🚔 Deploy Patrol Team'}
        </button>
      </div>
    );
  };

  // Column component
  const Column = ({
    title, items, color, emoji, glow,
  }: {
    title: string; items: Hotspot[]; color: string; emoji: string; glow: string;
  }) => (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: '280px' }}>
      {/* Column header */}
      <div style={{
        padding: '14px 16px', marginBottom: '12px', borderRadius: '10px',
        background: `linear-gradient(135deg, ${color}15, ${color}08)`,
        border: `1px solid ${color}25`,
        boxShadow: `0 0 20px ${glow}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '14px', fontWeight: '800', color: '#fff' }}>
            {emoji} {title}
          </span>
          <span style={{
            padding: '3px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: '700',
            background: `${color}20`, color: color,
          }}>
            {items.length}
          </span>
        </div>
      </div>

      {/* Card list */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', gap: '10px',
        overflowY: 'auto', paddingRight: '4px',
      }}>
        {items.map((h) => <HotspotCard key={h.cluster_id} h={h} />)}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <SkeletonLoader variant="card" height="80px" />
        <div style={{ display: 'flex', gap: '16px' }}>
          <SkeletonLoader variant="card" height="400px" />
          <SkeletonLoader variant="card" height="400px" />
          <SkeletonLoader variant="card" height="400px" />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Summary Stats Row */}
      <div style={{
        display: 'flex', gap: '16px', padding: '16px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        {[
          { label: 'Clusters Requiring Action', value: `${critical.length + high.length}`, color: '#ef4444' },
          { label: 'Violations Covered (Top 50)', value: formatNumber(totalViolationsCovered, true), color: '#f59e0b' },
          {
            label: 'Coverage Percentage',
            value: totalAllViolations ? formatPercent(totalViolationsCovered / totalAllViolations, 0) : '—',
            color: '#10b981',
          },
          { label: 'Teams Deployed', value: `${deployedIds.size}`, color: '#3b82f6' },
        ].map((stat) => (
          <div key={stat.label} style={{
            flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px',
          }}>
            <span style={{ fontSize: '10px', color: '#64748b', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {stat.label}
            </span>
            <span style={{ fontSize: '20px', fontWeight: '800', color: stat.color }}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {/* Kanban Columns */}
      <div style={{
        flex: 1, display: 'flex', gap: '16px', padding: '16px 20px',
        overflowX: 'auto', overflowY: 'hidden',
      }}>
        <Column title="Critical" items={critical} color="#ef4444" emoji="🔴" glow="rgba(239, 68, 68, 0.1)" />
        <Column title="High Priority" items={high} color="#f59e0b" emoji="🟡" glow="rgba(245, 158, 11, 0.08)" />
        <Column title="Monitor" items={monitor} color="#3b82f6" emoji="🔵" glow="rgba(59, 130, 246, 0.06)" />
      </div>

      {/* Toast notification */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
          background: '#1e293b', border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '10px', padding: '12px 20px', color: '#10b981',
          fontSize: '13px', fontWeight: '600',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
          animation: 'fadeInUp 0.3s ease',
        }}>
          {toast}
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
