import React from 'react';

// Falling snow over every page. Positions come from the index so they never jump on re-render. Decoration only.
const FLAKES = Array.from({ length: 40 }, (_, i) => {
  const size = 3 + (i % 4) * 1.5;
  const duration = 9 + (i % 7) * 2;
  return {
    left: `${(i * 37) % 100}%`,
    width: size,
    height: size,
    animationDuration: `${duration}s`,
    animationDelay: `${-((i * 13) % duration)}s`, // negative: already falling on load
  };
});

export const Snow: React.FC = () => (
  <div aria-hidden="true" className="fixed inset-0 z-40 overflow-hidden pointer-events-none">
    {FLAKES.map((style, i) => <span key={i} className="snowflake" style={style} />)}
  </div>
);
