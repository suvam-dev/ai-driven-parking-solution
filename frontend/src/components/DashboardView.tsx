'use client';

import React, { useState, useEffect } from 'react';
import { fetchHotspots, fetchSummaryStats } from '@/lib/api';
import { formatNumber, formatPercent, formatScore, getSeverityColor, getSeverityLabel, getSeverityBg } from '@/lib/utils';
import type { Hotspot, SummaryStats } from '@/lib/types';
import { MetricCardSkeleton } from './SkeletonLoader';
import SkeletonLoader from './SkeletonLoader';

interface DashboardViewProps {
  setActiveView?: (view: string) => void;
}

export default function DashboardView({ setActiveView }: DashboardViewProps = {}) {
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [topHotspots, setTopHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchSummaryStats(),
      fetchHotspots(10),
    ])
      .then(([summaryData, top10]) => {
        setStats(summaryData);
        setTopHotspots(top10);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Dashboard data fetch error:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="view-container animate-fade-in" id="view-dashboard">
      {/* ==================== HERO SECTION ==================== */}
      <div className="hero" id="heroSection">
        <div className="hero__background"></div>
        <div className="hero__content">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', background: 'rgba(15, 23, 42, 0.7)', borderRadius: '100px', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#fff', fontSize: '12px', marginBottom: '24px', backdropFilter: 'blur(8px)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 12px #10b981', animation: 'pulse 2s infinite' }}></span>
            Spatial Clustering Active — {stats ? `${formatNumber(stats.totalHotspots)} Hotspots Monitored` : 'Initializing...'}
          </div>
          <h1 className="hero__title">Data-Driven Parking<br />Intelligence Platform</h1>
          <p className="hero__subtitle">Detect illegal parking hotspots, quantify their impact on traffic flow, and enable targeted enforcement across Bengaluru.</p>
          <div className="hero__actions">
            <button className="hero__cta-primary" id="btnViewMap" onClick={() => setActiveView?.('analysis')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
              Explore Hotspot Map
            </button>
            <button className="hero__cta-secondary" id="btnViewBoard" onClick={() => setActiveView?.('reports')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
              Intelligence Report
            </button>
          </div>

          {/* Live Stats Strip */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '32px', marginTop: '64px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '24px' }}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '28px', fontWeight: '800', color: '#fff' }}>
                {stats ? formatNumber(stats.totalHotspots) : '—'}
              </span>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Hotspot Clusters</span>
            </div>
            <div style={{ width: '1px', height: '32px', background: 'rgba(255, 255, 255, 0.1)' }}></div>
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '28px', fontWeight: '800', color: '#fff' }}>
                {stats ? formatNumber(stats.totalViolations, true) : '—'}
              </span>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Violations Analyzed</span>
            </div>
            <div style={{ width: '1px', height: '32px', background: 'rgba(255, 255, 255, 0.1)' }}></div>
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '28px', fontWeight: '800', color: '#ef4444' }}>
                {stats ? stats.criticalHotspots : '—'}
              </span>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Critical Zones</span>
            </div>
            <div style={{ width: '1px', height: '32px', background: 'rgba(255, 255, 255, 0.1)' }}></div>
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '28px', fontWeight: '800', color: '#10b981' }}>
                {stats ? `${stats.maxRecurrenceDays}d` : '—'}
              </span>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Monitoring Window</span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== KPI METRICS ROW ==================== */}
      <div className="section" id="metricsSection" style={{ padding: '0 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', width: '100%' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>Operations Intelligence</h2>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Metrics derived from DBSCAN spatial clustering</p>
          </div>
        </div>

        <div className="metrics-row" style={{ padding: '0 0 24px 0' }}>
          {loading ? (
            <>
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
            </>
          ) : stats ? (
            <>
              {/* Critical Hotspots */}
              <div className="metric-card">
                <div className="metric-card__icon metric-card__icon--red" style={{ backgroundColor: 'var(--red-light)', color: 'var(--red-dark)' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <div className="metric-card__value">{stats.criticalHotspots}</div>
                <div className="metric-card__label">Critical Hotspots</div>
                <div className="metric-card__trend metric-card__trend--down" style={{ color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                  Rank 1–20 impact zone
                </div>
              </div>

              {/* Total Violations */}
              <div className="metric-card">
                <div className="metric-card__icon metric-card__icon--amber">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                </div>
                <div className="metric-card__value">{formatNumber(stats.totalViolations, true)}</div>
                <div className="metric-card__label">Total Violations Detected</div>
                <div className="metric-card__trend metric-card__trend--up">
                  Across {stats.totalHotspots} clusters
                </div>
              </div>

              {/* Average Impact */}
              <div className="metric-card">
                <div className="metric-card__icon metric-card__icon--emerald">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                </div>
                <div className="metric-card__value">{formatPercent(stats.avgImpactScore)}</div>
                <div className="metric-card__label">Avg Impact Score</div>
                <div className="metric-card__trend metric-card__trend--up">
                  Composite scoring index
                </div>
              </div>

              {/* High Priority Zones */}
              <div className="metric-card">
                <div className="metric-card__icon metric-card__icon--blue">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <div className="metric-card__value">{stats.highHotspots}</div>
                <div className="metric-card__label">High Priority Zones</div>
                <div className="metric-card__trend" style={{ color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                  Rank 21–100 requiring patrol
                </div>
              </div>

              {/* Vehicle Weight Impact */}
              <div className="metric-card">
                <div className="metric-card__icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#7c3aed' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                </div>
                <div className="metric-card__value">{(stats.avgVehicleWeight * 100).toFixed(0)}%</div>
                <div className="metric-card__label">Heavy Vehicle Impact</div>
                <div className="metric-card__trend" style={{ color: '#7c3aed', backgroundColor: 'rgba(139, 92, 246, 0.1)' }}>
                  Weighted vehicle score (top 50)
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* ==================== BOTTOM GRID: Critical Hotspots + Enforcement Feed ==================== */}
      <div className="section" style={{ padding: '0 32px 32px 32px' }}>
        {error && (
          <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', color: '#ef4444', fontSize: '13px', marginBottom: '24px', textAlign: 'center' }}>
            ⚠️ Failed to load dashboard data: {error}. The API may be warming up — please refresh.
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Top Critical Hotspots Table */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '16px' }}>
              <h3 className="card-title" style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
                Top Critical Hotspots
              </h3>
              <button
                onClick={() => setActiveView?.('analysis')}
                style={{ fontSize: '12px', color: '#3b82f6', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                View All →
              </button>
            </div>
            {loading ? (
              <div style={{ padding: '12px' }}>
                <SkeletonLoader variant="table-row" count={5} />
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Junction</th>
                      <th>Violations</th>
                      <th>Score</th>
                      <th>Severity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topHotspots.slice(0, 5).map((h) => (
                      <tr key={h.cluster_id} style={{ cursor: 'pointer' }} onClick={() => setActiveView?.('analysis')}>
                        <td>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '28px', height: '28px', borderRadius: '8px', fontSize: '12px', fontWeight: '700',
                            background: getSeverityBg(h.impact_rank), color: getSeverityColor(h.impact_rank)
                          }}>
                            #{h.impact_rank}
                          </span>
                        </td>
                        <td><strong style={{ fontSize: '13px' }}>{h.representative_junction_name}</strong></td>
                        <td>{formatNumber(h.violation_count)}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ flex: 1, background: '#f1f5f9', height: '6px', borderRadius: '3px', overflow: 'hidden', minWidth: '60px' }}>
                              <div style={{ width: `${formatScore(h.impact_score)}%`, height: '100%', background: getSeverityColor(h.impact_rank), borderRadius: '3px' }}></div>
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: '600' }}>{formatScore(h.impact_score)}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge badge--${h.impact_rank <= 20 ? 'critical' : h.impact_rank <= 100 ? 'warning' : 'info'}`}>
                            {getSeverityLabel(h.impact_rank)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Enforcement Dispatch Feed */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '16px' }}>
              <h3 className="card-title" style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', display: 'inline-block', boxShadow: '0 0 8px #ef4444' }}></span>
                Enforcement Dispatch Feed
              </h3>
            </div>
            {loading ? (
              <div style={{ padding: '12px' }}>
                <SkeletonLoader variant="text" count={8} height="42px" />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {topHotspots.map((h, i) => (
                  <div
                    key={h.cluster_id}
                    style={{
                      display: 'flex', gap: '12px', alignItems: 'start', paddingBottom: '12px',
                      borderBottom: i < topHotspots.length - 1 ? '1px solid #f1f5f9' : 'none',
                      cursor: 'pointer',
                    }}
                    onClick={() => setActiveView?.('analysis')}
                  >
                    <span style={{
                      width: '32px', height: '32px', borderRadius: '8px',
                      background: getSeverityBg(h.impact_rank), color: getSeverityColor(h.impact_rank),
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '11px', fontWeight: '800', flexShrink: 0,
                    }}>
                      #{h.impact_rank}
                    </span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: '1.4' }}>
                        <strong style={{ color: getSeverityColor(h.impact_rank) }}>
                          {h.representative_junction_name}
                        </strong>
                        {' '}requires {h.impact_rank <= 3 ? 'immediate' : 'scheduled'} patrol — {formatNumber(h.violation_count)} violations, {formatScore(h.impact_score)}% impact
                      </p>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                        Active for {h.recurrence_days} days • Peak hour ratio: {formatPercent(h.peak_hour_ratio)}
                      </span>
                    </div>
                    <span style={{
                      fontSize: '10px', fontWeight: '700', padding: '4px 8px', borderRadius: '6px',
                      background: h.impact_rank <= 3 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: h.impact_rank <= 3 ? '#ef4444' : '#f59e0b',
                      whiteSpace: 'nowrap', flexShrink: 0,
                    }}>
                      {h.impact_rank <= 3 ? '🚨 URGENT' : h.impact_rank <= 10 ? '⚠️ HIGH' : '📋 QUEUE'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
