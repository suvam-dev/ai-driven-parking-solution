// =============================================================================
// Shared Utility Functions — Parking Intelligence Dashboard
// =============================================================================

import type { SeverityLevel } from './types';

// ---------------------------------------------------------------------------
// Severity Helpers
// ---------------------------------------------------------------------------

/** Map an impact_rank to a severity level */
export function getSeverityLevel(impactRank: number): SeverityLevel {
  if (impactRank <= 20) return 'critical';
  if (impactRank <= 100) return 'high';
  if (impactRank <= 300) return 'medium';
  return 'low';
}

/** Severity level → hex color */
export function getSeverityColor(impactRank: number): string {
  const level = getSeverityLevel(impactRank);
  switch (level) {
    case 'critical':
      return '#ef4444'; // Red
    case 'high':
      return '#f59e0b'; // Amber
    case 'medium':
      return '#3b82f6'; // Blue
    case 'low':
      return '#10b981'; // Green
  }
}

/** Severity level → human-readable label */
export function getSeverityLabel(impactRank: number): string {
  const level = getSeverityLevel(impactRank);
  switch (level) {
    case 'critical':
      return 'Critical';
    case 'high':
      return 'High';
    case 'medium':
      return 'Medium';
    case 'low':
      return 'Low';
  }
}

/** Severity level → background color (low opacity) */
export function getSeverityBg(impactRank: number): string {
  const level = getSeverityLevel(impactRank);
  switch (level) {
    case 'critical':
      return 'rgba(239, 68, 68, 0.12)';
    case 'high':
      return 'rgba(245, 158, 11, 0.12)';
    case 'medium':
      return 'rgba(59, 130, 246, 0.12)';
    case 'low':
      return 'rgba(16, 185, 129, 0.12)';
  }
}

// ---------------------------------------------------------------------------
// Number Formatting
// ---------------------------------------------------------------------------

/** Format a number with locale separators and optional K/M suffix */
export function formatNumber(n: number, compact: boolean = false): string {
  if (compact) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  }
  return n.toLocaleString('en-IN');
}

/** Format a ratio (0–1) as a percentage string */
export function formatPercent(ratio: number, decimals: number = 1): string {
  return `${(ratio * 100).toFixed(decimals)}%`;
}

/** Format impact score as a 0–100 integer */
export function formatScore(score: number): number {
  return Math.round(score * 100);
}

// ---------------------------------------------------------------------------
// Time Helpers
// ---------------------------------------------------------------------------

/** Convert an ISO date string to a relative "time ago" label */
export function getTimeAgo(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = now - then;

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

/** Format an ISO date string to a short readable format */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ---------------------------------------------------------------------------
// Vehicle Type Helpers
// ---------------------------------------------------------------------------

/** Clean a vehicle type key into a human-readable label */
export function vehicleTypeLabel(type: string): string {
  return type
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Vehicle type → icon color for charts */
export function vehicleTypeColor(type: string): string {
  const colors: Record<string, string> = {
    two_wheeler: '#3b82f6',
    three_wheeler: '#f59e0b',
    car: '#10b981',
    bus: '#ef4444',
    truck: '#8b5cf6',
    other: '#64748b',
  };
  return colors[type] || '#64748b';
}

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
