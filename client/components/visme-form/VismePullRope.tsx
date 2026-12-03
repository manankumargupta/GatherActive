'use client';

import React from 'react';

interface VismePullRopeProps {
  visible: boolean;
}

export default function VismePullRope({ visible }: VismePullRopeProps) {
  if (!visible) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-visible hidden lg:block">
      <svg className="w-full h-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ropeLaser" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <filter id="ropeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Dynamic Glowing Energy Cable */}
        <g className="animate-pulse">
          {/* Outer glow line */}
          <path
            d="M 330 250 Q 420 230 480 260"
            stroke="url(#ropeLaser)"
            strokeWidth="10"
            strokeOpacity="0.4"
            fill="none"
            filter="url(#ropeGlow)"
          />

          {/* Main Core Energy Cable */}
          <path
            d="M 330 250 Q 420 230 480 260"
            stroke="url(#ropeLaser)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="8 4"
            fill="none"
            className="animate-shimmer"
          />

          {/* Core White Hot Beam */}
          <path
            d="M 330 250 Q 420 230 480 260"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Mascot Grip Anchor Ring */}
          <circle cx="330" cy="250" r="7" fill="#38bdf8" filter="url(#ropeGlow)" />
          <circle cx="330" cy="250" r="3" fill="#ffffff" />

          {/* Tow Clamp on Card Anchor */}
          <rect x="475" y="252" width="12" height="16" rx="3" fill="#6366f1" stroke="#a5b4fc" strokeWidth="2" />
          <circle cx="481" cy="260" r="3" fill="#38bdf8" />

          {/* Sparks at clamp point */}
          <g transform="translate(485, 260)" className="animate-ping">
            <line x1="-8" y1="-8" x2="8" y2="8" stroke="#fbcfe8" strokeWidth="2" />
            <line x1="8" y1="-8" x2="-8" y2="8" stroke="#fbcfe8" strokeWidth="2" />
          </g>
        </g>
      </svg>
    </div>
  );
}
