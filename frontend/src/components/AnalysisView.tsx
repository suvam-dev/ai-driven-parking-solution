'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import HotspotPanel from './HotspotPanel';
import EnforcementBoard from './EnforcementBoard';
import { fetchHotspots, computeRankTiers } from '@/lib/api';
import { formatNumber, formatPercent, formatScore, getSeverityColor, getSeverityBg, getSeverityLabel } from '@/lib/utils';
import type { Hotspot, RankTier } from '@/lib/types';
import SkeletonLoader from './SkeletonLoader';

// Dynamically import Leaflet Map to avoid SSR errors
const HotspotsMap = dynamic(() => import('./HotspotsMap'), {
  ssr: false,
  loading: () => (
    <div style={{ display: 'flex', width: '100%', height: '100%', minHeight: '450px', alignItems: 'center', justifyContent: 'center', background: '#0e131f', color: '#94a3b8', fontSize: '13px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
      Loading Maps Engine...
    </div>
  )
});

type ViewMode = 'map' | 'enforcement' | 'analytics';
type SeverityFilter = 'all' | 'critical' | 'high' | 'medium';
type SortField = 'impact_score' | 'violation_count' | 'recurrence_days';

export default function AnalysisView() {
  const [viewMode, setViewMode] = useState<ViewMode>('map');

  // Live hotspots states
  const [allHotspots, setAllHotspots] = useState<Hotspot[]>([]);
  const [selectedClusterId, setSelectedClusterId] = useState<number | null>(null);
  const [loadingHotspots, setLoadingHotspots] = useState(true);

  // Filters
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('impact_score');

  // Analytics data
  const [rankTiers, setRankTiers] = useState<RankTier[]>([]);

  // Analytics table sort
  const [tableSortCol, setTableSortCol] = useState('impact_rank');
  const [tableSortDir, setTableSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    setLoadingHotspots(true);
    fetchHotspots()
      .then((data) => {
        setAllHotspots(data);
        setRankTiers(computeRankTiers(data));
        setLoadingHotspots(false);
      })
      .catch((err) => {
        console.error("Error fetching hotspots: ", err);
        setLoadingHotspots(false);
      });
  }, []);

  // Filtered and sorted hotspots for the left panel
  const filteredHotspots = useMemo(() => {
    let result = allHotspots;
    // Severity filter
    if (severityFilter === 'critical') result = result.filter((h) => h.impact_rank <= 20);
    else if (severityFilter === 'high') result = result.filter((h) => h.impact_rank > 20 && h.impact_rank <= 100);
    else if (severityFilter === 'medium') result = result.filter((h) => h.impact_rank > 100);
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((h) => h.representative_junction_name.toLowerCase().includes(q));
    }
    // Sort
    result = [...result].sort((a, b) => {
      if (sortField === 'impact_score') return b.impact_score - a.impact_score;
      if (sortField === 'violation_count') return b.violation_count - a.violation_count;
      if (sortField === 'recurrence_days') return b.recurrence_days - a.recurrence_days;
      return 0;
    });
    return result;
  }, [allHotspots, severityFilter, searchQuery, sortField]);

  // Analytics table data (top 50)
  const tableData = useMemo(() => {
    const sorted = [...allHotspots.slice(0, 50)];
    sorted.sort((a: any, b: any) => {
      const valA = a[tableSortCol];
      const valB = b[tableSortCol];
      if (valA < valB) return tableSortDir === 'asc' ? -1 : 1;
      if (valA > valB) return tableSortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [allHotspots, tableSortCol, tableSortDir]);

  const handleTableSort = (col: string) => {
    if (tableSortCol === col) {
      setTableSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setTableSortCol(col);
      setTableSortDir('asc');
    }
  };

  const sortIcon = (col: string) => tableSortCol === col ? (tableSortDir === 'asc' ? ' ▲' : ' ▼') : ' ↕';

  // Summary stats
  const totalViolations = allHotspots.reduce((s, h) => s + h.violation_count, 0);
  const avgImpact = allHotspots.length > 0 ? allHotspots.reduce((s, h) => s + h.impact_score, 0) / allHotspots.length : 0;
  const criticalCount = allHotspots.filter((h) => h.impact_rank <= 20).length;

  // Bar chart dimensions
  const barSvgWidth = 500;
  const barSvgHeight = 220;
  const barPad = 40;

  return (
    <div className="analytics animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b0f19' }}>
      
      {/* Header Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px 16px 32px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: '#0e131f' }}>
        <div>
          <h2 style={{ fontWeight: '800', fontSize: '24px', color: '#fff', margin: 0 }}>Traffic Intelligence</h2>
          <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '13px' }}>
            {viewMode === 'map' 
              ? 'Live spatial parking congestion hotspots and priority targeted enforcement maps.' 
              : viewMode === 'enforcement'
              ? 'Ranked enforcement dispatch board — deploy patrol teams to high-impact zones.'
              : 'Real-time pattern analysis, violation distributions, and junction impact leaderboard.'}
          </p>
        </div>

        {/* View Mode Switcher */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          {[
            { key: 'map' as ViewMode, label: 'Hotspots Map' },
            { key: 'enforcement' as ViewMode, label: 'Enforcement Board' },
            { key: 'analytics' as ViewMode, label: 'Analytics' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setViewMode(item.key)}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                background: viewMode === item.key ? '#3b82f6' : 'transparent',
                color: '#fff',
                fontWeight: '600',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'map' ? (
        /* ==================== GEOSPATIAL MAP VIEW ==================== */
        <div style={{ display: 'flex', flex: 1, position: 'relative', overflow: 'hidden' }}>
          
          {/* Left Panel: Filtered Hotspot List */}
          <div style={{
            width: '340px',
            background: '#0e131f',
            borderRight: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}>
            {/* Filter controls */}
            <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '800', color: '#fff' }}>Targeted Enforcement</h3>
              <p style={{ margin: '0 0 12px 0', fontSize: '11px', color: '#64748b' }}>
                {filteredHotspots.length} junctions matching filters
              </p>

              {/* Search */}
              <input
                type="text"
                placeholder="Search junction name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%', padding: '8px 12px', background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
                  color: '#fff', fontSize: '12px', outline: 'none', marginBottom: '10px',
                }}
              />

              {/* Severity filter pills */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                {([
                  { key: 'all', label: 'All', color: '#94a3b8' },
                  { key: 'critical', label: '🔴 Critical', color: '#ef4444' },
                  { key: 'high', label: '🟡 High', color: '#f59e0b' },
                  { key: 'medium', label: '🔵 Moderate', color: '#3b82f6' },
                ] as const).map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setSeverityFilter(f.key)}
                    style={{
                      padding: '4px 10px', borderRadius: '100px', fontSize: '10px', fontWeight: '700',
                      border: `1px solid ${severityFilter === f.key ? f.color : 'rgba(255,255,255,0.1)'}`,
                      background: severityFilter === f.key ? `${f.color}20` : 'transparent',
                      color: severityFilter === f.key ? f.color : '#64748b',
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Sort selector */}
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as SortField)}
                style={{
                  width: '100%', padding: '6px 10px', background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px',
                  color: '#cbd5e1', fontSize: '11px', cursor: 'pointer', outline: 'none',
                }}
              >
                <option value="impact_score">Sort by Impact Score</option>
                <option value="violation_count">Sort by Violations</option>
                <option value="recurrence_days">Sort by Recurrence</option>
              </select>
            </div>

            {/* Hotspot list */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
              {loadingHotspots ? (
                <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '12px', padding: '40px 0' }}>
                  Fetching priorities...
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {filteredHotspots.slice(0, 50).map((hotspot) => {
                    const isSelected = selectedClusterId === hotspot.cluster_id;
                    const color = getSeverityColor(hotspot.impact_rank);
                    return (
                      <div
                        key={hotspot.cluster_id}
                        onClick={() => setSelectedClusterId(hotspot.cluster_id)}
                        style={{
                          padding: '12px',
                          background: isSelected ? 'rgba(59, 130, 246, 0.12)' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${isSelected ? 'rgba(59, 130, 246, 0.35)' : 'rgba(255,255,255,0.05)'}`,
                          borderRadius: '10px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                        onMouseOver={(e) => {
                          if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
                        }}
                        onMouseOut={(e) => {
                          if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: '700', color }}>
                            RANK #{hotspot.impact_rank}
                          </span>
                          <span style={{ fontSize: '11px', fontWeight: '700', color: '#cbd5e1' }}>
                            {formatScore(hotspot.impact_score)}% score
                          </span>
                        </div>
                        <h4 style={{ margin: '0 0 6px 0', fontSize: '13px', fontWeight: '700', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {hotspot.representative_junction_name}
                        </h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b' }}>
                          <span>{formatNumber(hotspot.violation_count)} violations</span>
                          <span>{hotspot.recurrence_days}d active</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Center Map */}
          <div style={{ flex: 1, height: '100%', minHeight: '550px', padding: '16px' }}>
            <HotspotsMap
              onSelectHotspot={(cid) => setSelectedClusterId(cid)}
              selectedClusterId={selectedClusterId}
            />
          </div>

          {/* Right Sliding Detail Panel */}
          {selectedClusterId !== null && (
            <HotspotPanel
              clusterId={selectedClusterId}
              onClose={() => setSelectedClusterId(null)}
            />
          )}
        </div>

      ) : viewMode === 'enforcement' ? (
        /* ==================== ENFORCEMENT BOARD VIEW ==================== */
        <EnforcementBoard onSelectHotspot={(cid) => { setSelectedClusterId(cid); setViewMode('map'); }} />

      ) : (
        /* ==================== ANALYTICS VIEW ==================== */
        <div style={{ overflowY: 'auto', flex: 1, paddingBottom: '32px' }}>

          {/* Summary Stats */}
          <div style={{ display: 'flex', gap: '16px', padding: '20px 32px' }}>
            {[
              { label: 'Total Hotspots', value: allHotspots.length.toString(), color: '#3b82f6' },
              { label: 'Total Violations', value: formatNumber(totalViolations, true), color: '#f59e0b' },
              { label: 'Critical Zones', value: criticalCount.toString(), color: '#ef4444' },
              { label: 'Avg Impact Score', value: formatPercent(avgImpact), color: '#10b981' },
            ].map((s) => (
              <div key={s.label} style={{
                flex: 1, padding: '16px 20px', background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px',
              }}>
                <span style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '4px' }}>{s.label}</span>
                <span style={{ fontSize: '24px', fontWeight: '800', color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>

          <div style={{ padding: '0 32px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Chart 1: Violation Distribution by Rank Tier */}
            <div className="chart-card" style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>Violation Distribution by Rank Tier</span>
              </div>
              <div style={{ padding: '20px' }}>
                {loadingHotspots ? <SkeletonLoader variant="chart" /> : (
                  <svg width="100%" height={barSvgHeight} viewBox={`0 0 ${barSvgWidth} ${barSvgHeight}`}>
                    {/* Y-axis labels */}
                    {Array.from({ length: 5 }).map((_, i) => {
                      const maxVal = Math.max(...rankTiers.map((t) => t.totalViolations), 1);
                      const y = barPad + (i / 4) * (barSvgHeight - barPad * 2);
                      const labelVal = formatNumber(Math.round(maxVal - (i / 4) * maxVal), true);
                      return (
                        <g key={`grid-${i}`}>
                          <line x1={barPad} y1={y} x2={barSvgWidth - barPad} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
                          <text x={barPad - 6} y={y + 4} fill="#64748b" fontSize="9" textAnchor="end">{labelVal}</text>
                        </g>
                      );
                    })}
                    {/* Bars */}
                    {rankTiers.map((tier, idx) => {
                      const maxVal = Math.max(...rankTiers.map((t) => t.totalViolations), 1);
                      const barW = 50;
                      const gap = 25;
                      const x = barPad + 20 + idx * (barW + gap);
                      const heightVal = (tier.totalViolations / maxVal) * (barSvgHeight - barPad * 2);
                      const y = barSvgHeight - barPad - heightVal;
                      const colors = ['#ef4444', '#f59e0b', '#f97316', '#3b82f6', '#10b981'];
                      return (
                        <g key={tier.label}>
                          <rect x={x} y={y} width={barW} height={heightVal} fill={colors[idx]} rx={4} opacity={0.85} />
                          <text x={x + barW / 2} y={y - 6} fill="#cbd5e1" fontSize="10" fontWeight="700" textAnchor="middle">
                            {formatNumber(tier.totalViolations, true)}
                          </text>
                          <text x={x + barW / 2} y={barSvgHeight - 12} fill="#64748b" fontSize="8" fontWeight="600" textAnchor="middle">
                            {tier.label.split('(')[0].trim()}
                          </text>
                        </g>
                      );
                    })}
                    <line x1={barPad} y1={barSvgHeight - barPad} x2={barSvgWidth - barPad} y2={barSvgHeight - barPad} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  </svg>
                )}
              </div>
            </div>

            {/* Chart 2: Top 10 Junctions by Impact */}
            <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>Top 10 Junctions by Impact</span>
              </div>
              <div style={{ padding: '16px 20px' }}>
                {loadingHotspots ? <SkeletonLoader variant="text" count={10} height="28px" /> : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {allHotspots.slice(0, 10).map((h) => {
                      const color = getSeverityColor(h.impact_rank);
                      return (
                        <div key={h.cluster_id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{
                            width: '24px', fontSize: '10px', fontWeight: '800', color,
                            textAlign: 'right', flexShrink: 0,
                          }}>
                            #{h.impact_rank}
                          </span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '11px', color: '#cbd5e1', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {h.representative_junction_name}
                            </div>
                            <div style={{ height: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: '2px', overflow: 'hidden', marginTop: '3px' }}>
                              <div style={{
                                width: `${h.impact_score * 100}%`, height: '100%',
                                background: `linear-gradient(90deg, ${color}cc, ${color}66)`, borderRadius: '2px',
                              }}></div>
                            </div>
                          </div>
                          <span style={{ fontSize: '11px', fontWeight: '700', color, minWidth: '36px', textAlign: 'right' }}>
                            {formatScore(h.impact_score)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Junction Impact Leaderboard Table */}
          <div style={{ margin: '24px 32px 0 32px', background: '#111827', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>Junction Impact Leaderboard</span>
              <span style={{ fontSize: '11px', color: '#64748b' }}>Click headers to sort • Top 50 shown</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {[
                      { col: 'impact_rank', label: 'Rank' },
                      { col: 'representative_junction_name', label: 'Junction' },
                      { col: 'violation_count', label: 'Violations' },
                      { col: 'recurrence_days', label: 'Recurrence' },
                      { col: 'peak_hour_ratio', label: 'Peak Ratio' },
                      { col: 'vehicle_weight_score', label: 'Vehicle Wt' },
                      { col: 'impact_score', label: 'Impact Score' },
                    ].map((header) => (
                      <th
                        key={header.col}
                        onClick={() => handleTableSort(header.col)}
                        style={{ padding: '12px 14px', textAlign: 'left', color: '#94a3b8', fontWeight: '600', fontSize: '11px', whiteSpace: 'nowrap' }}
                      >
                        {header.label}{sortIcon(header.col)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((h) => (
                    <tr
                      key={h.cluster_id}
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
                      onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                      onClick={() => { setSelectedClusterId(h.cluster_id); setViewMode('map'); }}
                    >
                      <td style={{ padding: '10px 14px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          width: '28px', height: '24px', borderRadius: '6px', fontSize: '11px', fontWeight: '700',
                          background: getSeverityBg(h.impact_rank), color: getSeverityColor(h.impact_rank),
                        }}>
                          #{h.impact_rank}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px', color: '#cbd5e1', fontWeight: '600', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.representative_junction_name}
                      </td>
                      <td style={{ padding: '10px 14px', fontWeight: '600', color: '#fff' }}>{formatNumber(h.violation_count)}</td>
                      <td style={{ padding: '10px 14px', color: '#cbd5e1' }}>{h.recurrence_days} days</td>
                      <td style={{ padding: '10px 14px', color: h.peak_hour_ratio > 0.3 ? '#ef4444' : '#cbd5e1' }}>{formatPercent(h.peak_hour_ratio)}</td>
                      <td style={{ padding: '10px 14px', color: '#cbd5e1' }}>{(h.vehicle_weight_score * 100).toFixed(0)}%</td>
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ flex: 1, background: 'rgba(255,255,255,0.04)', height: '6px', borderRadius: '3px', overflow: 'hidden', minWidth: '60px' }}>
                            <div style={{
                              width: `${formatScore(h.impact_score)}%`, height: '100%',
                              background: getSeverityColor(h.impact_rank), borderRadius: '3px',
                            }}></div>
                          </div>
                          <span style={{ fontSize: '11px', fontWeight: '700', color: getSeverityColor(h.impact_rank), minWidth: '30px' }}>
                            {formatScore(h.impact_score)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
