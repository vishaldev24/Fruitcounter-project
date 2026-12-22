import { ArrowRight } from 'lucide-react';
import type { Fruit } from '../types';
import { FruitThumbnail } from './FruitThumbnail';

interface FruitShelfProps {
  featuredFruits: Fruit[];
  totalFruitsCount: number;
  activeFruitId?: string | null;
  onSelectFruit: (fruit: Fruit) => void;
  onOpenAllCatalog: () => void;
}

export function FruitShelf({
  featuredFruits,
  totalFruitsCount,
  activeFruitId,
  onSelectFruit,
  onOpenAllCatalog,
}: FruitShelfProps) {
  return (
    <section className="border-t border-[#E6E0D4] pt-7">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-editorial text-[28px] font-medium text-[#101920] sm:text-[32px]">
            Explore the fruit shelf
          </h2>

          <div className="flex items-center gap-4">
            <span className="font-label text-[10.5px] text-[#5C6266]">
              {String(featuredFruits.length).padStart(2, '0')} SIGNATURE / {totalFruitsCount} TOTAL
            </span>
            <button
              type="button"
              onClick={onOpenAllCatalog}
              className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0D3829] transition hover:underline cursor-pointer"
            >
              <span>All Indian fruits</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Exact horizontal 5-card shelf grid matching uploaded screenshots */}
        <div className="shelf-scroll mt-5 grid auto-cols-[minmax(205px,1fr)] grid-flow-col gap-3.5 overflow-x-auto pb-2 lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible">
          {featuredFruits.map((fruit) => {
            const isActive = activeFruitId === fruit.id;
            return (
              <button
                key={fruit.id}
                type="button"
                onClick={() => onSelectFruit(fruit)}
                style={{
                  backgroundColor: isActive ? fruit.theme.tintBg : '#FFFFFF',
                  borderColor: isActive ? fruit.theme.tintBorder : '#E6E0D4',
                }}
                className={`group flex items-center gap-3.5 rounded-[16px] border p-2.5 text-left transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'shadow-[0_6px_18px_rgba(16,25,32,0.06)]'
                    : 'hover:-translate-y-0.5 hover:border-[#C8BFAF] hover:shadow-[0_6px_16px_rgba(16,25,32,0.05)]'
                }`}
              >
                <div className="h-[64px] w-[64px] shrink-0 overflow-hidden rounded-[12px]">
                  <FruitThumbnail
                    name={fruit.name}
                    imageUrl={fruit.imageUrl}
                    heroBg={fruit.theme.heroBg}
                    heroBgSecondary={fruit.theme.heroBgSecondary}
                    model3d={fruit.model3d}
                    className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="min-w-0 pr-1">
                  <div className="font-label text-[10px] text-[#6B7074]">
                    {fruit.indexLabel}
                  </div>
                  <div className="mt-0.5 truncate text-[15px] font-semibold text-[#101920]">
                    {fruit.name}
                  </div>
                  <div
                    className="mt-0.5 truncate text-[12px] font-medium"
                    style={{ color: isActive ? fruit.theme.labelText : '#687075' }}
                  >
                    {isActive ? 'Viewing now' : 'View fruit'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
