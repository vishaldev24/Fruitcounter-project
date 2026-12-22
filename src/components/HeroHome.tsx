import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Box, Image as ImageIcon } from 'lucide-react';
import type { Fruit } from '../types';
import { Fruit3DViewer } from './Fruit3DViewer';

interface HeroHomeProps {
  featuredFruit: Fruit;
  totalFruits: number;
  onShopFeatured: () => void;
  onBrowseAll: () => void;
}

export function HeroHome({
  featuredFruit,
  totalFruits,
  onShopFeatured,
  onBrowseAll,
}: HeroHomeProps) {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-5 pb-10 pt-8 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:pb-12 lg:pt-12"
    >
      {/* Left editorial copy column */}
      <div className="lg:col-span-6">
        <p className="font-label text-[11px] font-medium text-[#52585C]">
          THE FRUIT COUNTER
        </p>

        <h1 className="mt-5 font-editorial text-[56px] font-normal leading-[0.96] text-[#101920] sm:text-[74px] lg:text-[84px]">
          Find your
          <br />
          fresh pick.
        </h1>

        <p className="mt-6 max-w-[440px] text-[17px] leading-[1.6] text-[#565E63] sm:text-[18px]">
          Explore {totalFruits} fresh Indian fruits in real-time 3D, choose how
          much you need, and add your picks to your cart.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={onShopFeatured}
            className="group inline-flex h-[54px] items-center gap-5 rounded-[14px] bg-[#0D3829] px-7 text-[15px] font-semibold text-[#FBF9F5] shadow-[0_8px_20px_rgba(13,56,41,0.18)] transition hover:bg-[#08291E] active:scale-[0.98] cursor-pointer"
          >
            <span>Shop {featuredFruit.name.toLowerCase()}s</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={onBrowseAll}
            className="inline-flex h-[54px] items-center gap-2 rounded-[14px] border border-[#DDD6C9] bg-white px-6 text-[14px] font-semibold text-[#101920] transition hover:border-[#0D3829]/45 hover:bg-[#F7F3EC] cursor-pointer"
          >
            Browse all {totalFruits} fruits
          </button>
        </div>

        <div className="mt-10 border-t border-[#E6E0D4] pt-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-label text-[10.5px] text-[#5C6266]">
            <span>{String(totalFruits).padStart(2, '0')} FRUITS</span>
            <span>BY THE PIECE OR WEIGHT</span>
            <span>LIVE 3D VIEW</span>
          </div>
        </div>
      </div>

      {/* Right showcase card (Photo or Real-time 3D) */}
      <div className="lg:col-span-6">
        <div
          className="relative aspect-square w-full overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(16,25,32,0.08)] sm:aspect-[1/0.95] lg:aspect-[1/0.92]"
          style={{ backgroundColor: featuredFruit.theme.heroBg }}
        >
          {/* Top bar overlay inside showcase card */}
          <div className="pointer-events-none absolute inset-x-5 top-5 z-10 flex items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full bg-white px-4 py-1.5 font-label text-[10px] font-medium text-[#101920] shadow-sm">
              FEATURED FRUIT
            </span>

            {/* Photo / 3D Switch */}
            <div className="pointer-events-auto inline-flex items-center rounded-full border border-black/10 bg-white/90 p-1 shadow-sm backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  viewMode === 'photo'
                    ? 'bg-[#0D3829] text-white'
                    : 'text-[#3C4448] hover:text-[#101920]'
                }`}
              >
                <ImageIcon className="h-3 w-3" />
                Photo
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-[#0D3829] text-white'
                    : 'text-[#3C4448] hover:text-[#101920]'
                }`}
              >
                <Box className="h-3 w-3" />
                3D Live
              </button>
            </div>
          </div>

          {viewMode === 'photo' ? (
            <button
              type="button"
              onClick={onShopFeatured}
              className="group relative h-full w-full cursor-pointer"
              aria-label={`View ${featuredFruit.name}`}
            >
              <img
                src={featuredFruit.imageUrl}
                alt={featuredFruit.name}
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </button>
          ) : (
            <Fruit3DViewer
              config={featuredFruit.model3d}
              bgColor={featuredFruit.theme.heroBg}
              bgColorSecondary={featuredFruit.theme.heroBgSecondary}
              isDarkBg={featuredFruit.theme.isDarkHero}
              className="h-full w-full"
            />
          )}
        </div>
      </div>
    </motion.section>
  );
}
