import React from 'react';
import santaRun from '../assets/images/santa_run.webp';

// Santa's sleigh galloping left to right across the Christmas bar: 10 video frames in one strip. Decoration only.
export const SleighRun: React.FC = () => (
  <span aria-hidden="true" className="sleigh-run">
    <span className="sleigh-frames" style={{ backgroundImage: `url(${santaRun})` }} />
  </span>
);
