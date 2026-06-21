// =============================================================================
// Centralized API Client — Parking Intelligence Dashboard
// =============================================================================

import type {
  Hotspot,
  Violation,
  GeoJSONCollection,
  SummaryStats,
  RankTier,
} from './types';
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://event-driven-congestion-updated.vercel.app';
// ---------------------------------------------------------------------------
// Core Fetch Helpers
// ---------------------------------------------------------------------------

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`API ${path} returned ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Endpoint Functions
// ---------------------------------------------------------------------------

/** Fetch hotspots sorted by impact_score descending */
export async function fetchHotspots(
  limit?: number,
  minScore?: number
): Promise<Hotspot[]> {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', String(limit));
  if (minScore !== undefined) params.set('min_score', String(minScore));
  const qs = params.toString();
  return apiFetch<Hotspot[]>(`/api/hotspots${qs ? `?${qs}` : ''}`);
}

/** Fetch GeoJSON FeatureCollection for map rendering */
export async function fetchGeoJSON(
  limit?: number,
  minScore?: number
): Promise<GeoJSONCollection> {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', String(limit));
  if (minScore !== undefined) params.set('min_score', String(minScore));
  const qs = params.toString();
  return apiFetch<GeoJSONCollection>(`/api/hotspots/geojson${qs ? `?${qs}` : ''}`);
}

/** Fetch details for a single hotspot cluster */
export async function fetchHotspotDetail(clusterId: number): Promise<Hotspot> {
  return apiFetch<Hotspot>(`/api/hotspots/${clusterId}`);
}

/** Fetch violation records for a cluster */
export async function fetchViolations(
  clusterId: number,
  limit: number = 100
): Promise<Violation[]> {
  return apiFetch<Violation[]>(`/api/hotspots/${clusterId}/violations?limit=${limit}`);
}

// ---------------------------------------------------------------------------
// Derived Aggregations
// ---------------------------------------------------------------------------

/** Compute dashboard-level KPIs from the full hotspot dataset */
export async function fetchSummaryStats(): Promise<SummaryStats> {
  const hotspots = await fetchHotspots(); // all hotspots

  const totalHotspots = hotspots.length;
  const totalViolations = hotspots.reduce((s, h) => s + h.violation_count, 0);
  const criticalHotspots = hotspots.filter((h) => h.impact_rank <= 20).length;
  const highHotspots = hotspots.filter(
    (h) => h.impact_rank > 20 && h.impact_rank <= 100
  ).length;
  const avgImpactScore =
    hotspots.reduce((s, h) => s + h.impact_score, 0) / (totalHotspots || 1);
  const maxRecurrenceDays = Math.max(...hotspots.map((h) => h.recurrence_days), 0);

  // Average vehicle weight of top-50
  const top50 = hotspots.slice(0, 50);
  const avgVehicleWeight =
    top50.reduce((s, h) => s + h.vehicle_weight_score, 0) / (top50.length || 1);

  // Top-3 junctions (already sorted by impact_score desc)
  const top3Junctions = hotspots.slice(0, 3).map((h) => ({
    name: h.representative_junction_name,
    rank: h.impact_rank,
    violations: h.violation_count,
    score: h.impact_score,
  }));

  return {
    totalHotspots,
    totalViolations,
    criticalHotspots,
    highHotspots,
    avgImpactScore,
    maxRecurrenceDays,
    avgVehicleWeight,
    top3Junctions,
    vehicleDistribution: {}, // populated when violation-level data is fetched
  };
}

/** Bucket hotspots into rank tiers for analytics charts */
export function computeRankTiers(hotspots: Hotspot[]): RankTier[] {
  const tiers: RankTier[] = [
    { label: 'Critical (1–10)', minRank: 1, maxRank: 10, count: 0, totalViolations: 0 },
    { label: 'High (11–50)', minRank: 11, maxRank: 50, count: 0, totalViolations: 0 },
    { label: 'Medium (51–100)', minRank: 51, maxRank: 100, count: 0, totalViolations: 0 },
    { label: 'Moderate (101–300)', minRank: 101, maxRank: 300, count: 0, totalViolations: 0 },
    { label: 'Low (300+)', minRank: 301, maxRank: Infinity, count: 0, totalViolations: 0 },
  ];

  for (const h of hotspots) {
    for (const t of tiers) {
      if (h.impact_rank >= t.minRank && h.impact_rank <= t.maxRank) {
        t.count++;
        t.totalViolations += h.violation_count;
        break;
      }
    }
  }

  return tiers;
}

/** Aggregate vehicle types from a set of violations */
export function aggregateVehicleTypes(
  violations: Violation[]
): Record<string, number> {
  const stats: Record<string, number> = {};
  for (const v of violations) {
    const type = v.vehicle_type_clean || 'other';
    stats[type] = (stats[type] || 0) + 1;
  }
  return stats;
}
