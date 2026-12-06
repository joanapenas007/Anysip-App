import React, { useState } from 'react';
import { ArrowRight, LayoutGrid, List } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { SHOWCASE_ITEMS } from '../../../data/drinks';
import type { ScreenId } from '../../../types/anysip';

const EASE = [0.16, 1, 0.3, 1] as const;

interface HomePageProps {
  selectedIds: string[];
  onNavigate: (screen: ScreenId) => void;
  onSelectDrink: (id: string) => void;
  matchCount: number;
}

const ROW_BUTTON_BASE =
  'inline-flex items-baseline gap-2 md:gap-3.5 px-2 py-0.5 md:py-[2px] text-left';
const ROW_INDEX_BASE = 'font-mono text-[11px] md:text-[13px] tabular-nums tracking-tight';
const ROW_TITLE_BASE =
  'font-display text-[clamp(1.65rem,5.3vw,4.55rem)] font-extrabold leading-[0.92] tracking-[-0.035em] uppercase whitespace-nowrap';

export const HomePage: React.FC<HomePageProps> = ({
  selectedIds,
  onNavigate,
  onSelectDrink,
  matchCount,
}) => {
  const [viewMode, setViewMode] = useState<'lista' | 'grelha'>('lista');
  const [activeIndex, setActiveIndex] = useState<number>(2);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const cardX = useSpring(rawX, { stiffness: 180, damping: 26, mass: 0.5 });
  const cardY = useSpring(rawY, { stiffness: 180, damping: 26, mass: 0.5 });
  const mirrorX = useTransform(cardX, (v) => -v);
  const mirrorY = useTransform(cardY, (v) => -v);

  const activeItem = SHOWCASE_ITEMS[activeIndex] ?? SHOWCASE_ITEMS[0]!;

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(normX * 36);
    rawY.set(normY * 60);
  };

  const handleStageMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <section
      aria-label="Índice visual anysip"
      className="max-w-[1360px] mx-auto px-4 md:px-10 pt-2 pb-[88px] md:py-6 min-h-[calc(100svh-52px)] md:min-h-[calc(100svh-68px)] flex flex-col justify-between"
    >
      <AnimatePresence mode="wait">
        {viewMode === 'lista' ? (
          <motion.div
            key="showcase-lista"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            className="relative flex-1 flex items-center justify-center py-2 md:py-4 select-none overflow-x-clip"
          >
            {/* Layer 1 (z-10): Interactive stack behind the centered photo; active title stays solid canvas outside the photo */}
            <div className="relative z-10 w-full flex flex-col items-center justify-center">
              {SHOWCASE_ITEMS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.recipeId}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => {
                      if (window.innerWidth < 768 && !isActive) {
                        setActiveIndex(idx);
                      } else {
                        onSelectDrink(item.recipeId);
                      }
                    }}
                    className={`group cursor-pointer transition-colors duration-150 ${ROW_BUTTON_BASE} ${item.offsetClass}`}
                  >
                    <span
                      className={`${ROW_INDEX_BASE} transition-colors duration-150 ${
                        isActive ? 'text-lime font-semibold' : 'text-canvas/25 group-hover:text-canvas/55'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span
                      className={`${ROW_TITLE_BASE} transition-colors duration-150 ${
                        isActive ? 'text-canvas' : 'text-canvas/16 group-hover:text-canvas/40'
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Layer 2 (z-20): Centered floating photo card with isolated mix-blend-difference mirror locked pixel-for-pixel */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
            >
              <motion.div style={{ x: cardX, y: cardY }} className="relative flex flex-col items-center">
                <div className="relative w-[225px] sm:w-[285px] md:w-[335px] lg:w-[380px] aspect-[4/5] overflow-hidden isolate shadow-[0_28px_80px_rgba(0,0,0,0.85)] bg-neutral-950">
                  {SHOWCASE_ITEMS.map((item, idx) => (
                    <img
                      key={item.recipeId}
                      src={item.imageSrc}
                      alt=""
                      loading="eager"
                      decoding="async"
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ease-out ${
                        idx === activeIndex ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  ))}

                  {/* Exact aligned active text inside the isolated photo frame using mix-blend-difference */}
                  <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 mix-blend-difference">
                    <motion.div
                      style={{ x: mirrorX, y: mirrorY }}
                      className="w-[1400px] flex flex-col items-center justify-center"
                    >
                      {SHOWCASE_ITEMS.map((item, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                          <div
                            key={item.recipeId}
                            className={`${ROW_BUTTON_BASE} ${item.offsetClass} ${
                              isActive ? 'opacity-100' : 'opacity-0'
                            }`}
                          >
                            <span className={`${ROW_INDEX_BASE} text-white font-semibold`}>
                              {item.index}
                            </span>
                            <span className={`${ROW_TITLE_BASE} text-white`}>
                              {item.title}
                            </span>
                          </div>
                        );
                      })}
                    </motion.div>
                  </div>
                </div>

                {/* Whisper-quiet Unsplash attribution directly beneath the photo */}
                <span className="absolute top-full right-0 mt-1.5 font-mono text-[8.5px] tracking-[0.02em] text-canvas/35 whitespace-nowrap">
                  unsplash · {activeItem.photographer}
                </span>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="showcase-grelha"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="flex-1 py-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-2 mb-5 pb-3 border-b border-canvas/15">
              <div>
                <h1 className="font-display text-[clamp(1.6rem,3vw,2.3rem)] font-bold tracking-[-0.03em] text-canvas">
                  Galeria{' '}
                  <em className="font-serif italic font-medium text-lime">anysip</em>
                </h1>
              </div>
              <p className="text-[9px] font-mono text-canvas/35">
                imagens via unsplash
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {SHOWCASE_ITEMS.map((item, idx) => (
                <motion.button
                  key={item.recipeId}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.025, ease: EASE }}
                  onClick={() => onSelectDrink(item.recipeId)}
                  className="group text-left cursor-pointer focus-visible:outline-none"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-canvas/15 bg-black/30">
                    <img
                      src={item.imageSrc}
                      alt={item.imageAlt}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0b0b0b]/85 text-lime font-mono text-[10.5px] tabular-nums border border-canvas/15">
                      {item.index} · {item.category}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between gap-3">
                    <span className="font-display text-[16px] md:text-[18px] font-bold tracking-tight text-canvas group-hover:text-lime transition-colors">
                      {item.title}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-canvas/60 group-hover:text-lime group-hover:translate-x-0.5 transition-all shrink-0"
                      strokeWidth={1.8}
                    />
                  </div>
                  <p className="mt-0.5 text-[8.5px] font-mono text-canvas/35">
                    unsplash · {item.photographer}
                  </p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom utility bar */}
      <div className="pt-4 mt-2 border-t border-canvas/15 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Modo de visualização"
          className="inline-flex items-center gap-1"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'lista'}
            onClick={() => setViewMode('lista')}
            className={`min-h-[44px] px-3 inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.08em] cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'lista'
                ? 'text-lime font-semibold'
                : 'text-canvas/55 hover:text-canvas'
            }`}
          >
            <List className="w-4 h-4" strokeWidth={1.8} />
            <span>Lista</span>
          </button>

          <span aria-hidden="true" className="text-canvas/25 text-xs">
            /
          </span>

          <button
            type="button"
            aria-pressed={viewMode === 'grelha'}
            onClick={() => setViewMode('grelha')}
            className={`min-h-[44px] px-3 inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.08em] cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'grelha'
                ? 'text-lime font-semibold'
                : 'text-canvas/55 hover:text-canvas'
            }`}
          >
            <LayoutGrid className="w-4 h-4" strokeWidth={1.8} />
            <span>Grelha</span>
          </button>
        </div>

        <span className="hidden lg:inline font-mono text-[10.5px] text-canvas/55">
          Passa o rato para pré-visualizar · Clica para abrir a receita
        </span>

        <div className="flex items-center gap-2 ml-auto">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('resultados')}
              className="min-h-[44px] px-4 rounded-full bg-blush text-olive text-[12.5px] font-semibold inline-flex items-center gap-2 hover:bg-canvas transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Bebidas ({matchCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('seletor')}
            className="min-h-[44px] px-4 rounded-full border border-canvas/35 text-canvas text-[12.5px] font-medium inline-flex items-center gap-2 hover:border-lime hover:bg-lime hover:text-olive transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Seletor (17)</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('receitas')}
            className="min-h-[44px] px-4 md:px-5 rounded-full bg-lime text-olive text-[12.5px] font-semibold inline-flex items-center gap-2 hover:bg-blush transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Todas as receitas</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </section>
  );
};
