// =============================================================================
// Shared TypeScript types for the Parking Intelligence Dashboard
// =============================================================================

/** Severity tiers based on impact_rank */
export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low';

// ---------------------------------------------------------------------------
// API Response Types
// ---------------------------------------------------------------------------

/** Hotspot cluster aggregate — matches GET /api/hotspots response shape */
export interface Hotspot {
  cluster_id: number;
  centroid_lat: number;
  centroid_lng: number;
  violation_count: number;
  avg_dwell_minutes: number;
  peak_hour_ratio: number;
  recurrence_days: number;
  vehicle_weight_score: number;
  representative_junction_name: string;
  norm_violation_count: number;
  norm_avg_dwell: number;
  norm_recurrence_days: number;
  impact_score: number;
  impact_rank: number;
}

/** Individual violation record — matches GET /api/hotspots/{id}/violations */
export interface Violation {
  id: string;
  latitude: number;
  longitude: number;
  created_datetime: string;
  vehicle_type_clean: string;
  violation_type_clean: string;
  junction_name: string;
  dwell_minutes: number | null;
  is_peak_hour: boolean;
  cluster_id: number;
}

// ---------------------------------------------------------------------------
// GeoJSON Types
// ---------------------------------------------------------------------------

export interface GeoJSONProperties {
  cluster_id: number;
  representative_junction_name: string;
  violation_count: number;
  avg_dwell_minutes: number;
  peak_hour_ratio: number;
  recurrence_days: number;
  vehicle_weight_score: number;
  impact_score: number;
  impact_rank: number;
}

export interface GeoJSONFeature {
  type: 'Feature';
  properties: GeoJSONProperties;
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
}

export interface GeoJSONCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

// ---------------------------------------------------------------------------
// Derived / Computed Types
// ---------------------------------------------------------------------------

/** Dashboard-level aggregate KPIs computed from the full hotspot dataset */
export interface SummaryStats {
  totalHotspots: number;
  totalViolations: number;
  criticalHotspots: number;   // impact_rank <= 20
  highHotspots: number;       // impact_rank 21-100
  avgImpactScore: number;
  maxRecurrenceDays: number;
  avgVehicleWeight: number;
  top3Junctions: Array<{
    name: string;
    rank: number;
    violations: number;
    score: number;
  }>;
  vehicleDistribution: Record<string, number>; // aggregated across violations
}

/** Rank tier bucket for analytics charts */
export interface RankTier {
  label: string;
  minRank: number;
  maxRank: number;
  count: number;
  totalViolations: number;
}
