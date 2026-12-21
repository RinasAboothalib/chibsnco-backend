import React from 'react';
import { ChristmasBand } from '../components/FeaturedCreations';
import { useCreations } from '../lib/remote';

export const ChristmasPage: React.FC = () => (
  <ChristmasBand items={useCreations().filter((item) => item.category === 'christmas')} page />
);
