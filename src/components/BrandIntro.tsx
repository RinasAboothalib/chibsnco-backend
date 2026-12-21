import React from 'react';
import { motion } from 'motion/react';
import { Palette, HeartHandshake, TreePine } from 'lucide-react';

export const BrandIntro: React.FC = () => {
  const pillars = [
    {
      icon: TreePine,
      iconBg: 'bg-[#101B2B]',
      iconColor: 'text-[#E8A598]',
      title: 'Smooth Solid Wood',
      text: 'Carefully turned natural wooden peg dolls, weighted comfortably and polished smooth as an organic canvas.',
    },
    {
      icon: Palette,
      iconBg: 'bg-[#7D2235]',
      iconColor: 'text-[#FAF7F2]',
      title: 'Intricate Hand-Painting',
      text: 'Every hairstyle, clothing motif, and eye sparkle is painted with micro brushes — no mass printing, only artist touch.',
    },
    {
      icon: HeartHandshake,
      iconBg: 'bg-[#8C6544]',
      iconColor: 'text-[#FAF7F2]',
      title: 'Sealed Keepsake Quality',
      text: 'Finished with gentle protective non-toxic sealant, guarding colors and memories for years to come.',
    },
  ];

  return (
    <section id="about" className="py-20 sm:py-28 bg-[#FAF7F2] relative overflow-hidden border-b border-[#E8E1D7]">
      {/* Decorative ambient subtle circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#F4EDE4]/60 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Craftsmanship Pillars with Staggered Scroll Reveal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.6, delay: 0.15 * idx }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="p-5 rounded-2xl bg-[#F7F2EC] border border-[#E8E1D7]/60 transition-shadow hover:shadow-sm"
              >
                <div className={`w-10 h-10 rounded-full ${pillar.iconBg} flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${pillar.iconColor}`} />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#101B2B] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C6A79] leading-relaxed font-light">
                  {pillar.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
