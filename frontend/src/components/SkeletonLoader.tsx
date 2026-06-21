'use client';

import React from 'react';

interface SkeletonProps {
  variant?: 'card' | 'text' | 'table-row' | 'chart' | 'circle';
  width?: string;
  height?: string;
  count?: number;
}

export default function SkeletonLoader({
  variant = 'text',
  width,
  height,
  count = 1,
}: SkeletonProps) {
  const baseStyle: React.CSSProperties = {
    background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.8s ease-in-out infinite',
    borderRadius: '8px',
  };

  const variants: Record<string, React.CSSProperties> = {
    text: { ...baseStyle, width: width || '100%', height: height || '14px', borderRadius: '4px' },
    card: { ...baseStyle, width: width || '100%', height: height || '120px', borderRadius: '12px' },
    'table-row': { ...baseStyle, width: width || '100%', height: height || '48px', borderRadius: '6px' },
    chart: { ...baseStyle, width: width || '100%', height: height || '200px', borderRadius: '12px' },
    circle: { ...baseStyle, width: width || '40px', height: height || '40px', borderRadius: '50%' },
  };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ ...variants[variant], marginBottom: count > 1 ? '8px' : '0' }} />
      ))}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `,
      }} />
    </>
  );
}

/** A full-card skeleton with an icon, value, and label placeholder */
export function MetricCardSkeleton() {
  return (
    <div style={{
      flex: 1,
      minWidth: '200px',
      background: 'rgba(255,255,255,0.02)',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid rgba(255,255,255,0.06)',
    }}>
      <SkeletonLoader variant="circle" width="40px" height="40px" />
      <div style={{ marginTop: '16px' }}>
        <SkeletonLoader variant="text" width="60%" height="28px" />
      </div>
      <div style={{ marginTop: '8px' }}>
        <SkeletonLoader variant="text" width="80%" height="14px" />
      </div>
      <div style={{ marginTop: '12px' }}>
        <SkeletonLoader variant="text" width="50%" height="12px" />
      </div>
    </div>
  );
}
