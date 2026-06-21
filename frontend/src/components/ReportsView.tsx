"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchHotspots } from '@/lib/api';
import { formatNumber, formatPercent, formatScore, getSeverityColor } from '@/lib/utils';
import type { Hotspot } from '@/lib/types';
import { GlassCard } from './ui/GlassCard';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Download, FileText, CheckCircle2, GitCommit, Database, Map as MapIcon, Activity, Zap, TrendingUp, Calendar, Clock } from 'lucide-react';

export default function ReportsView() {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchHotspots()
      .then((data) => { setHotspots(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const totalViolations = hotspots.reduce((s, h) => s + h.violation_count, 0);
  const criticalCount = hotspots.filter((h) => h.impact_rank <= 20).length;
  const highCount = hotspots.filter((h) => h.impact_rank > 20 && h.impact_rank <= 100).length;
  const mediumCount = hotspots.filter((h) => h.impact_rank > 100 && h.impact_rank <= 300).length;
  const lowCount = hotspots.filter((h) => h.impact_rank > 300).length;
  
  const avgImpact = hotspots.length > 0 ? hotspots.reduce((s, h) => s + h.impact_score, 0) / hotspots.length : 0;
  const maxRecurrence = hotspots.length > 0 ? Math.max(...hotspots.map((h) => h.recurrence_days)) : 0;
  const top3 = hotspots.slice(0, 3);

  const handleExportCSV = () => {
    const headers = ['Rank', 'Cluster ID', 'Junction', 'Violations', 'Impact Score', 'Peak Hour Ratio', 'Recurrence Days', 'Vehicle Weight', 'Lat', 'Lng'];
    const rows = hotspots.map((h) => [
      h.impact_rank, h.cluster_id, `"${h.representative_junction_name}"`,
      h.violation_count, h.impact_score.toFixed(4), h.peak_hour_ratio.toFixed(4),
      h.recurrence_days, h.vehicle_weight_score.toFixed(4), h.centroid_lat.toFixed(6), h.centroid_lng.toFixed(6),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `urbanflow_intelligence_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast('CSV exported successfully');
    setTimeout(() => setToast(null), 3000);
  };

  const methodologies = [
    { id: 1, title: 'Data Ingestion', desc: 'Raw violation records loaded from Bengaluru Traffic Police CSV (100MB+)', icon: Database },
    { id: 2, title: 'Filtering & Cleaning', desc: 'Removed non-parking violations, standardized vehicle types, cleaned coordinates', icon: Activity },
    { id: 3, title: 'DBSCAN Clustering', desc: 'Spatial clustering with eps=0.003° (~300m), min_samples=5 to identify hotspot zones', icon: MapIcon },
    { id: 4, title: 'Feature Engineering', desc: 'Computed violation count, peak-hour ratio, recurrence days, vehicle weight scores', icon: GitCommit },
    { id: 5, title: 'Composite Scoring', desc: 'Weighted formula: 0.3×violations + 0.2×peak + 0.2×recurrence + 0.15×vehicle + 0.15×dwell', icon: Zap },
    { id: 6, title: 'Impact Ranking', desc: 'All clusters ranked by composite impact score for enforcement prioritization', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen w-full pt-32 pb-20 px-6 max-w-6xl mx-auto flex flex-col gap-8">
      {/* Toast */}
      {toast && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-24 right-6 z-50 flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 px-4 py-2 rounded-xl backdrop-blur-md shadow-2xl"
        >
          <CheckCircle2 className="size-4" />
          <span className="text-sm font-medium">{toast}</span>
        </motion.div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4">
        <div>
          <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">Intelligence Report</h2>
          <p className="text-gray-400 text-lg">
            Data-driven analysis summary and enforcement recommendations for Bengaluru parking violations.
          </p>
        </div>
      </div>

      {/* Executive Summary */}
      <GlassCard gradient className="p-8 md:p-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
            <FileText className="size-5" />
          </div>
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Executive Summary</span>
        </div>
        
        <h3 className="text-2xl md:text-3xl font-semibold text-white leading-tight mb-6">
          Data-Driven DBSCAN Clustering Identified <span className="text-blue-400">{loading ? '...' : <AnimatedNumber value={hotspots.length} />}</span> Illegal Parking
          Hotspots from <span className="text-emerald-400">{loading ? '...' : <AnimatedNumber value={totalViolations} />}</span> Violation Records.
        </h3>
        
        <p className="text-gray-400 text-lg leading-relaxed mb-10 max-w-3xl">
          Our spatial data pipeline analyzed historical parking violation data across Bengaluru,
          applying DBSCAN spatial clustering with optimized epsilon and minimum sample parameters.
          The analysis identified <strong className="text-red-400 font-semibold">{criticalCount} critical zones</strong> requiring
          immediate enforcement action, with the top cluster at
          {top3.length > 0 && <strong className="text-white font-semibold"> {top3[0]?.representative_junction_name}</strong>}
          {' '}recording {top3.length > 0 ? formatNumber(top3[0]?.violation_count || 0) : '—'} violations over {maxRecurrence} days
          of active monitoring.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-white/10">
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Total Hotspots</div>
            <div className="text-3xl font-bold text-blue-400">{loading ? '...' : formatNumber(hotspots.length)}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Total Violations</div>
            <div className="text-3xl font-bold text-emerald-400">{loading ? '...' : formatNumber(totalViolations, true)}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Critical Zones</div>
            <div className="text-3xl font-bold text-red-400">{loading ? '...' : String(criticalCount)}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Avg Impact Score</div>
            <div className="text-3xl font-bold text-white">{loading ? '...' : formatPercent(avgImpact)}</div>
          </div>
        </div>
      </GlassCard>

      {/* Enforcement Priority Distribution */}
      <div>
        <h3 className="text-xl font-bold text-white mb-6">Enforcement Priority Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard className="p-6 border-red-500/20 bg-red-500/5">
            <div className="text-3xl font-bold text-red-400 mb-1">{loading ? '...' : criticalCount}</div>
            <div className="text-sm font-semibold text-white">Critical</div>
            <div className="text-xs text-gray-500 mt-1">Rank 1-20</div>
          </GlassCard>
          <GlassCard className="p-6 border-amber-500/20 bg-amber-500/5">
            <div className="text-3xl font-bold text-amber-400 mb-1">{loading ? '...' : highCount}</div>
            <div className="text-sm font-semibold text-white">High</div>
            <div className="text-xs text-gray-500 mt-1">Rank 21-100</div>
          </GlassCard>
          <GlassCard className="p-6 border-blue-500/20 bg-blue-500/5">
            <div className="text-3xl font-bold text-blue-400 mb-1">{loading ? '...' : mediumCount}</div>
            <div className="text-sm font-semibold text-white">Medium</div>
            <div className="text-xs text-gray-500 mt-1">Rank 101-300</div>
          </GlassCard>
          <GlassCard className="p-6 border-emerald-500/20 bg-emerald-500/5">
            <div className="text-3xl font-bold text-emerald-400 mb-1">{loading ? '...' : lowCount}</div>
            <div className="text-sm font-semibold text-white">Low</div>
            <div className="text-xs text-gray-500 mt-1">Rank 301+</div>
          </GlassCard>
        </div>
      </div>

      {/* Methodology */}
      <div>
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <span className="text-2xl">📐</span> Methodology
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {methodologies.map((step) => {
            const Icon = step.icon;
            return (
              <GlassCard key={step.id} className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white font-bold text-sm">
                    {step.id}
                  </div>
                  <h4 className="text-base font-semibold text-white">{step.title}</h4>
                </div>
                <div className="flex items-start gap-3">
                  <Icon className="size-5 shrink-0 text-gray-500 mt-0.5" />
                  <p className="text-sm text-gray-400 leading-relaxed">{step.desc}</p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Export & Download */}
      <GlassCard className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border-emerald-500/20 bg-emerald-500/5">
        <div>
          <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
            <span className="text-2xl">📤</span> Export & Download
          </h3>
          <p className="text-gray-400 text-sm max-w-xl mb-4">
            Download the complete analysis results for offline review, integration with existing enforcement systems, or presentation to stakeholders.
          </p>
          <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
            <span className="flex items-center gap-1.5"><Calendar className="size-4 text-gray-400" /> Data window: {maxRecurrence} days</span>
            <span className="text-gray-600">•</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4 text-gray-400" /> Last pipeline run: Today</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button onClick={handleExportCSV} className="bg-white text-black hover:bg-gray-200">
            <Download className="mr-2 size-4" />
            Download Hotspots CSV ({hotspots.length} records)
          </Button>
          <Button variant="outline">
            <FileText className="mr-2 size-4" />
            Generate Full PDF Report
          </Button>
        </div>
      </GlassCard>

      {/* Top 20 Enforcement Priority Table */}
      <div>
        <h3 className="text-xl font-bold text-white mb-6">Top 20 Enforcement Priority — Impact Summary</h3>
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/5 text-gray-400 border-b border-white/10 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Rank</th>
                  <th className="px-6 py-4">Junction</th>
                  <th className="px-6 py-4 text-right">Violations</th>
                  <th className="px-6 py-4 text-right">Recurrence</th>
                  <th className="px-6 py-4 text-right">Peak Ratio</th>
                  <th className="px-6 py-4 text-right">Vehicle Wt</th>
                  <th className="px-6 py-4 text-right">Impact Score</th>
                  <th className="px-6 py-4 text-center">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">Loading priority data...</td>
                  </tr>
                ) : (
                  hotspots.slice(0, 20).map((h) => (
                    <tr key={h.cluster_id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-300">#{h.impact_rank}</td>
                      <td className="px-6 py-4 font-medium text-white max-w-[200px] truncate" title={h.representative_junction_name}>
                        {h.representative_junction_name}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-blue-400">{formatNumber(h.violation_count)}</td>
                      <td className="px-6 py-4 text-right text-gray-300">{h.recurrence_days}d</td>
                      <td className="px-6 py-4 text-right text-gray-300">{formatPercent(h.peak_hour_ratio)}</td>
                      <td className="px-6 py-4 text-right text-gray-300">{formatPercent(h.vehicle_weight_score)}</td>
                      <td className="px-6 py-4 text-right font-bold text-white">{formatScore(h.impact_score)}%</td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={h.impact_rank <= 20 ? 'critical' : h.impact_rank <= 100 ? 'high' : 'medium'}>
                          {h.impact_rank <= 20 ? 'Critical' : h.impact_rank <= 100 ? 'High' : 'Medium'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

    </div>
  );
}
