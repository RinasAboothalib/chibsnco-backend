import React from 'react';

// Little trees and twinkling stars along the Christmas bar. Decoration only.
const TREES = [['2%', 26], ['9%', 18], ['20%', 22], ['79%', 22], ['90%', 18], ['96%', 26]] as const;
const STARS = [['5.5%', '18%', 10], ['14%', '55%', 8], ['26%', '20%', 9], ['73%', '60%', 9], ['85%', '16%', 10], ['93.5%', '48%', 8]] as const;

export const BarDecor: React.FC = () => (
  <span aria-hidden="true" className="absolute inset-0 pointer-events-none">
    {TREES.map(([left, size], i) => (
      // only the two outer trees fit beside the text on a phone
      <svg key={left} viewBox="0 0 20 24" style={{ left, height: size }} className={`absolute bottom-0.5 -translate-x-1/2 ${i === 0 || i === 5 ? '' : 'hidden md:block'}`}>
        <path d="M10 1 L15 8 H12.5 L17.5 14 H14 L19 20 H1 L6 14 H2.5 L7.5 8 H5 Z" fill="#1f6f43" />
        <rect x="8.5" y="20" width="3" height="4" fill="#6b4226" />
        <g fill="#c0152f"><circle cx="8" cy="11" r="1" /><circle cx="12.5" cy="16" r="1" /><circle cx="7" cy="18" r="1" /></g>
      </svg>
    ))}
    {STARS.map(([left, top, size], i) => (
      <span key={left} style={{ left, top, fontSize: size + 4, animationDelay: `${i * 0.35}s` }} className="absolute leading-none text-[#7D2235] motion-safe:animate-pulse hidden sm:block">★</span>
    ))}
  </span>
);
