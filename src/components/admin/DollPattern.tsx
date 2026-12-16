import React, { useId } from 'react';

// Hand-drawn doll faces and script lettering repeated like the logo badge. Decorative only.
const Face: React.FC<{ x: number; y: number; r?: number; style: 'bob' | 'bun' | 'cap' }> = ({ x, y, r = 0, style }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <ellipse cx="0" cy="2" rx="26" ry="30" />
    {style === 'bob' && <path d="M-30 8 C-38 -44 38 -44 30 8 M-25 -8 Q-4 -30 24 -10 M-30 8 L-31 38 M30 8 L31 38" />}
    {style === 'bun' && <><circle cx="0" cy="-44" r="11" /><path d="M-29 6 C-36 -38 36 -38 29 6 M-22 -12 Q0 -30 22 -12" /></>}
    {style === 'cap' && <path d="M-30 -4 C-30 -44 30 -44 30 -4 Z M-18 -38 L-14 -6 M0 -42 L0 -6 M18 -38 L14 -6" />}
    <circle cx="-9" cy="6" r="2" fill="currentColor" stroke="none" />
    <circle cx="9" cy="6" r="2" fill="currentColor" stroke="none" />
    <path d="M-6 18 Q0 24 6 18" />
  </g>
);

const Sparkle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path d={`M${x} ${y - 10} Q${x} ${y} ${x + 10} ${y} Q${x} ${y} ${x} ${y + 10} Q${x} ${y} ${x - 10} ${y} Q${x} ${y} ${x} ${y - 10}Z`} fill="#fff" stroke="none" opacity="0.5" />
);

export const DollPattern: React.FC<{ opacity?: number; scale?: number }> = ({ opacity = 0.6, scale = 1 }) => {
  const id = `dolls${useId().replace(/:/g, '')}`; // unique, so two patterns on one page never share a definition
  return (
  <svg aria-hidden className="absolute inset-0 -z-10 size-full" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id={id} width="420" height="420" patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>
        <g opacity={opacity}>
        <g fill="none" stroke="#C93A45" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" color="#C93A45">
          <Face x={85} y={95} r={-8} style="bob" />
          <Face x={300} y={120} r={10} style="bun" />
          <Face x={150} y={300} r={6} style="cap" />
          <Face x={365} y={330} r={-12} style="bob" />
          <Face x={15} y={380} r={14} style="bun" />
        </g>
        <g fill="#C93A45" stroke="none" fontFamily="Pacifico, cursive" fontSize="34">
          <text x="215" y="235" transform="rotate(-10 215 235)">Chibs</text>
          <text x="250" y="270" transform="rotate(-10 250 270)">&amp;co.</text>
        </g>
        <Sparkle x={200} y={40} />
        <Sparkle x={30} y={200} />
        <Sparkle x={400} y={210} />
        <Sparkle x={290} y={395} />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>
  );
};
