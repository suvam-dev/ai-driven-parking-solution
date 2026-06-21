"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ScoreRingProps {
  score: number; // 0-100
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function ScoreRing({ score, size = 120, strokeWidth = 8, className }: ScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  useEffect(() => {
    // Slight delay for dramatic effect on mount
    const timeout = setTimeout(() => setAnimatedScore(score), 300);
    return () => clearTimeout(timeout);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedScore / 100) * circumference;

  let colorClass = 'text-emerald-500';
  if (score < 40) colorClass = 'text-red-500';
  else if (score < 70) colorClass = 'text-amber-500';

  let bgGradient = 'from-emerald-500/20 to-emerald-500/5';
  if (score < 40) bgGradient = 'from-red-500/20 to-red-500/5';
  else if (score < 70) bgGradient = 'from-amber-500/20 to-amber-500/5';

  return (
    <div className={cn("relative flex items-center justify-center", className)} style={{ width: size, height: size }}>
      {/* Background glow */}
      <div className={cn("absolute inset-2 rounded-full bg-gradient-to-tr blur-xl opacity-50", bgGradient)} />
      
      <svg width={size} height={size} className="transform -rotate-90 relative z-10">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-white/10"
        />
        {/* Animated progress */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className={colorClass}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      
      {/* Score text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <span className="text-3xl font-bold text-white tracking-tighter">
          {Math.round(animatedScore)}<span className="text-sm text-gray-400 font-medium">%</span>
        </span>
      </div>
    </div>
  );
}
