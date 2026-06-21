import { useState, useEffect } from 'react';
import { API_URL } from '@/lib/config';

const API_BASE = API_URL;

export interface IntelligenceOverview {
  total_clusters: number;
  critical_zones: number;
  city_health_score: number;
  health_trend_7d: number;
}

export interface IntelligenceTrend {
  date: string;
  violations: number;
}

export interface IntelligenceRegion {
  subject: string;
  score: number;
  fullMark: number;
  trend: number;
  insight: string;
}

export interface IntelligenceInsight {
  id: number;
  type: string;
  text: string;
  action: string;
  time: string;
  confidence: number;
  color: string;
  bg: string;
  border: string;
}

export function useIntelligence() {
  const [overview, setOverview] = useState<IntelligenceOverview | null>(null);
  const [trends, setTrends] = useState<IntelligenceTrend[]>([]);
  const [regions, setRegions] = useState<IntelligenceRegion[]>([]);
  const [insights, setInsights] = useState<IntelligenceInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      try {
        const [overviewRes, trendsRes, regionsRes, insightsRes] = await Promise.all([
          fetch(`${API_BASE}/api/intelligence/overview`),
          fetch(`${API_BASE}/api/intelligence/trends`),
          fetch(`${API_BASE}/api/intelligence/regions`),
          fetch(`${API_BASE}/api/intelligence/insights`)
        ]);

        const oData = await overviewRes.json();
        const tData = await trendsRes.json();
        const rData = await regionsRes.json();
        const iData = await insightsRes.json();

        setOverview(oData);
        setTrends(tData);
        setRegions(rData);
        setInsights(iData);
      } catch (e) {
        console.error("Failed to fetch intelligence data:", e);
      } finally {
        setLoading(false);
      }
    }

    fetchAll();
  }, []);

  return { overview, trends, regions, insights, loading };
}
