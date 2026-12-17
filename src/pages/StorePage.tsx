import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { CreationsCatalog } from '../components/CreationsCatalog';
import { IMAGES } from '../data/chibiData';

interface StorePageProps {
  onNavigateHome: () => void;
  onNavigateCustomization: () => void;
}

export const StorePage: React.FC<StorePageProps> = ({ onNavigateHome, onNavigateCustomization }) => (
  <div className="bg-[#FAF7F2]/90 min-h-screen">
    <PageHeader
      badge="Shop"
      title="The Chibi Store"
      description="All our Sweet Chibis in one place. Pick one and order it on WhatsApp."
      currentPage="Store"
      onNavigateHome={onNavigateHome}
      bgImage={IMAGES.giftBox}
    />
    <CreationsCatalog onNavigateCustomization={onNavigateCustomization} />
  </div>
);
