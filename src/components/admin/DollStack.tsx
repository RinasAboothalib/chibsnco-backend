import React from 'react';
import row from '../../assets/cutouts/doll-row.webp';

// Cut-out doll row standing on the sidebar's bottom edge.
export const DollStack: React.FC = () => (
  <a href="#gallery" aria-label="See our dolls on the website" className="relative -mx-4 -mb-8 mt-auto hidden overflow-hidden md:block">
    <img src={row} alt="" className="-ml-[30%] w-[160%] max-w-none drop-shadow-[0_6px_8px_rgba(0,0,0,0.4)]" />
  </a>
);
