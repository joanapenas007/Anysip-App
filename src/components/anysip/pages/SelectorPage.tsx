import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Search, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { INGREDIENT_CATEGORIES, RECIPES } from '../../../data/drinks';
import type { Ingredient, IngredientCategory, ScreenId } from '../../../types/anysip';

const EASE = [0.16, 1, 0.3, 1] as const;
const CARD_HEIGHT = 400;
const CARD_GAP = 32;
const CARD_PITCH = CARD_HEIGHT + CARD_GAP;

interface SelectorPageProps {
  ingredients: Ingredient[];
  selectedIds: string[];
  onToggleIngredient: (id: string) => void;
  onClearSelection: () => void;
  onNavigate: (screen: ScreenId) => void;
  matchCount: number;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

interface IngredientInfo {
  recipeCount: number;
  summary: string;
}

interface CapabilitySlotProps {
  item: Ingredient;
  info: IngredientInfo;
  isSelected: boolean;
  onSelect: () => void;
  suppressClickRef: React.MutableRefObject<boolean>;
  compact?: boolean;
}

const CapabilitySlot: React.FC<CapabilitySlotProps> = ({
  item,
  info,
  isSelected,
  onSelect,
  suppressClickRef,
  compact = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const prefersReduced = useReducedMotion();
  const showHoverInfo = compact || isSelected || isHovered;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onClick={(e) => {
        if (suppressClickRef.current) {
          e.preventDefault();
          return;
        }
        onSelect();
      }}
      className={`group relative w-full text-left flex flex-col justify-between cursor-pointer select-none overflow-hidden rounded-[28px] border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        compact ? 'min-h-[268px] p-5' : 'h-[400px] p-7'
      } ${
        isSelected
          ? 'border-lime ring-2 ring-lime/55 bg-[#161a10] shadow-[0_18px_46px_rgba(172,198,83,0.18)]'
          : 'border-canvas/15 bg-[#141414] hover:border-lime/70 hover:shadow-[0_24px_60px_rgba(0,0,0,0.65)]'
      }`}
    >
      {/* Rounded ingredient image — always visible at rest and on hover */}
      <div className="pointer-events-none absolute inset-2.5 rounded-[22px] overflow-hidden">
        <img
          src={item.media.src}
          alt={item.media.alt}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover rounded-[22px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isSelected
              ? 'opacity-90 scale-[1.02]'
              : isHovered
                ? 'opacity-95 scale-[1.05]'
                : 'opacity-78 scale-100'
          }`}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            isSelected
              ? 'bg-gradient-to-t from-lime via-lime/65 to-black/15'
              : 'bg-gradient-to-t from-[#0b0b0b]/95 via-[#0b0b0b]/45 to-black/20'
          }`}
        />
      </div>

      {/* Top row: recipe count pill (blur-out on hover) + selection checkmark */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <motion.span
          initial={false}
          animate={
            prefersReduced
              ? { opacity: showHoverInfo ? 1 : 0 }
              : {
                  opacity: showHoverInfo ? 1 : 0,
                  filter: showHoverInfo ? 'blur(0px)' : 'blur(10px)',
                  y: showHoverInfo ? 0 : -4,
                }
          }
          transition={{ duration: 0.42, ease: EASE }}
          className={`inline-flex items-center px-3.5 py-1.5 rounded-full font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] ${
            isSelected
              ? 'bg-olive text-lime'
              : 'bg-[#0b0b0b]/80 backdrop-blur-md text-canvas border border-canvas/15'
          }`}
        >
          {info.recipeCount} {info.recipeCount === 1 ? 'receita' : 'receitas'}
        </motion.span>

        <span
          aria-hidden="true"
          className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
            isSelected
              ? 'bg-olive border-olive text-lime opacity-100 scale-100'
              : isHovered
                ? 'bg-[#0b0b0b]/60 backdrop-blur-sm border-lime text-transparent'
                : 'bg-[#0b0b0b]/60 backdrop-blur-sm border-canvas/35 text-transparent'
          }`}
        >
          <Check className="w-4 h-4" strokeWidth={2.5} />
        </span>
      </div>

      {/* Bottom editorial text with smooth blur-out reveal on hover */}
      <div className="relative z-10 mt-auto pt-8">
        <h3
          className={`font-display text-[clamp(1.4rem,2vw,1.95rem)] font-semibold leading-[1.08] tracking-[-0.025em] transition-colors duration-300 ${
            isSelected ? 'text-olive' : isHovered ? 'text-lime' : 'text-canvas'
          }`}
        >
          {item.name}
        </h3>

        <motion.div
          initial={false}
          animate={
            prefersReduced
              ? { opacity: showHoverInfo ? 1 : 0 }
              : {
                  opacity: showHoverInfo ? 1 : 0,
                  filter: showHoverInfo ? 'blur(0px)' : 'blur(10px)',
                  y: showHoverInfo ? 0 : 8,
                }
          }
          transition={{ duration: 0.48, ease: EASE }}
          className="mt-2.5 flex items-end justify-between gap-3"
        >
          <p
            className={`text-[13px] leading-snug ${
              isSelected ? 'text-olive/90' : 'text-canvas/85'
            }`}
          >
            {info.summary}
          </p>

          <span
            aria-hidden="true"
            className={`shrink-0 px-3.5 py-1.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${
              isSelected ? 'bg-olive text-lime' : 'bg-lime text-olive'
            }`}
          >
            {isSelected ? 'Escolhido' : 'Escolher'}
          </span>
        </motion.div>
      </div>
    </button>
  );
};

export const SelectorPage: React.FC<SelectorPageProps> = ({
  ingredients,
  selectedIds,
  onToggleIngredient,
  onClearSelection,
  onNavigate,
  matchCount,
  searchInputRef,
}) => {
  const [activeCategory, setActiveCategory] = useState<IngredientCategory>('Todos');
  const [query, setQuery] = useState('');
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const prefersReduced = useReducedMotion();

  const internalRef = useRef<HTMLInputElement | null>(null);
  const inputRef = searchInputRef ?? internalRef;

  const sectionRef = useRef<HTMLElement | null>(null);
  const gridViewportRef = useRef<HTMLDivElement | null>(null);
  const col1SlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const col2SlotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const scrollTargetRef = useRef(0);
  const scrollCurrentRef = useRef(0);
  const pointerDownRef = useRef(false);
  const pointerStartYRef = useRef(0);
  const pointerStartScrollRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const suppressClickRef = useRef(false);

  const ingredientMetaMap = useMemo(() => {
    const map = new Map<string, IngredientInfo>();
    ingredients.forEach((ing) => {
      const matchingRecipes = RECIPES.filter((r) =>
        r.ingredients.some((ri) => ri.ingredientId === ing.id)
      );
      const recipeNames = matchingRecipes.slice(0, 2).map((r) => r.name);
      const summary =
        recipeNames.length === 0
          ? `${ing.category} · pronto para combinar na tua despensa.`
          : recipeNames.length === 1
            ? `Presente em ${recipeNames[0]}.`
            : `Presente em ${recipeNames[0]}, ${recipeNames[1]}${
                matchingRecipes.length > 2 ? ' e mais.' : '.'
              }`;
      map.set(ing.id, {
        recipeCount: matchingRecipes.length,
        summary,
      });
    });
    return map;
  }, [ingredients]);

  const filteredIngredients = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ingredients.filter((item) => {
      const catMatch = activeCategory === 'Todos' || item.category === activeCategory;
      const textMatch = !q || item.name.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [ingredients, activeCategory, query]);

  const { leftItems, rightItems } = useMemo(() => {
    const left: Ingredient[] = [];
    const right: Ingredient[] = [];
    filteredIngredients.forEach((item, index) => {
      if (index % 2 === 0) left.push(item);
      else right.push(item);
    });
    return { leftItems: left, rightItems: right };
  }, [filteredIngredients]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    scrollTargetRef.current = 0;
    scrollCurrentRef.current = 0;
  }, [activeCategory, query]);

  // Dual opposing infinite vertical scroll matching lcg.media/capabilities/
  useEffect(() => {
    if (!isDesktop || prefersReduced || filteredIngredients.length === 0) {
      return;
    }

    const viewportEl = gridViewportRef.current;
    const sectionEl = sectionRef.current;
    if (!viewportEl || !sectionEl) return;

    const getViewportHeight = () => viewportEl.clientHeight || 780;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      const vh = getViewportHeight();
      const track1 = leftItems.length * CARD_PITCH;
      const track2 = rightItems.length * CARD_PITCH;
      const needsScroll = track1 > vh + 20 || track2 > vh + 20;
      if (!needsScroll) return;

      e.preventDefault();
      scrollTargetRef.current += e.deltaY * 0.9;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDownRef.current = true;
      pointerStartYRef.current = e.clientY;
      pointerStartScrollRef.current = scrollTargetRef.current;
      dragDistanceRef.current = 0;
      suppressClickRef.current = false;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!pointerDownRef.current) return;
      const dy = pointerStartYRef.current - e.clientY;
      dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dy));
      if (dragDistanceRef.current > 6) {
        suppressClickRef.current = true;
      }
      scrollTargetRef.current = pointerStartScrollRef.current + dy * 1.45;
    };

    const handlePointerUp = () => {
      if (!pointerDownRef.current) return;
      pointerDownRef.current = false;
      if (suppressClickRef.current) {
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
      }
    };

    sectionEl.addEventListener('wheel', handleWheel, { passive: false });
    viewportEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    let rafId = 0;

    const tick = () => {
      const vh = getViewportHeight();
      const track1 = leftItems.length * CARD_PITCH;
      const track2 = rightItems.length * CARD_PITCH;
      const canLoop1 = track1 > vh + CARD_HEIGHT + 40;
      const canLoop2 = track2 > vh + CARD_HEIGHT + 40;

      if (!canLoop1 && !canLoop2) {
        const maxDrift = Math.max(0, Math.max(track1, track2) - vh + 64);
        scrollTargetRef.current = Math.max(0, Math.min(maxDrift, scrollTargetRef.current));
      }

      scrollCurrentRef.current += (scrollTargetRef.current - scrollCurrentRef.current) * 0.09;
      const cur = scrollCurrentRef.current;

      leftItems.forEach((_, idx) => {
        const slot = col1SlotRefs.current[idx];
        if (!slot) return;
        const baseOffset = 28 + idx * CARD_PITCH;
        let y: number;
        if (canLoop1) {
          const wrapped = (((baseOffset - cur) % track1) + track1) % track1;
          y = wrapped >= track1 - CARD_PITCH ? wrapped - track1 : wrapped;
        } else {
          y = baseOffset - cur;
        }
        slot.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      });

      rightItems.forEach((_, idx) => {
        const slot = col2SlotRefs.current[idx];
        if (!slot) return;
        const staggerTop = canLoop2 ? -210 : 72;
        const baseOffset = staggerTop + idx * CARD_PITCH;
        let y: number;
        if (canLoop2) {
          const wrapped = (((baseOffset + cur) % track2) + track2) % track2;
          y = wrapped >= track2 - CARD_PITCH ? wrapped - track2 : wrapped;
        } else {
          y = baseOffset + Math.min(cur, 48);
        }
        slot.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      sectionEl.removeEventListener('wheel', handleWheel);
      viewportEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDesktop, prefersReduced, filteredIngredients.length, leftItems, rightItems]);

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = INGREDIENT_CATEGORIES[(index + 1) % INGREDIENT_CATEGORIES.length];
      if (next) setActiveCategory(next);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        INGREDIENT_CATEGORIES[
          (index - 1 + INGREDIENT_CATEGORIES.length) % INGREDIENT_CATEGORIES.length
        ];
      if (prev) setActiveCategory(prev);
    }
  };

  const headlineLines: { text: React.ReactNode; delay: number }[] = [
    { text: 'Escolhe os', delay: 0.05 },
    { text: 'ingredientes', delay: 0.14 },
    {
      text: (
        <>
          que tens{' '}
          <em className="font-serif italic font-medium text-[1.12em] tracking-[-0.015em] text-lime">
            em casa.
          </em>
        </>
      ),
      delay: 0.23,
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="Seletor de ingredientes"
      className="relative max-w-[1400px] mx-auto px-4 md:px-10 pt-6 pb-24 lg:py-0 lg:h-[calc(100vh-69px)] lg:overflow-hidden"
    >
      <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* LEFT COLUMN — Clean Editorial Text with Blur-Out Entrance */}
        <div className="lg:col-span-5 flex flex-col justify-center lg:pr-6">
          <div>
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, filter: 'blur(10px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.75, ease: EASE }}
              className="flex items-center justify-between gap-4"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-lime">
                Despensa e frigorífico
              </p>
              <span
                aria-hidden="true"
                className="hidden lg:inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-canvas/45"
              >
                <span className="w-6 h-6 rounded-full border border-canvas/30 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime" />
                </span>
                Scroll
              </span>
            </motion.div>

            <h1 className="mt-5 font-display text-[clamp(2.45rem,4.3vw,4.1rem)] font-semibold leading-[1.0] tracking-[-0.03em] text-canvas headline-balance">
              {headlineLines.map((line, idx) => (
                <motion.span
                  key={idx}
                  className="block pb-1"
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, filter: 'blur(16px)', y: 12 }
                  }
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: 0.9, delay: line.delay, ease: EASE }}
                >
                  {line.text}
                </motion.span>
              ))}
            </h1>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, filter: 'blur(12px)', y: 10 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              transition={{ duration: 0.9, delay: 0.32, ease: EASE }}
              className="mt-8 space-y-5 max-w-[440px]"
            >
              <div className="relative flex items-center border-b border-canvas/20 focus-within:border-lime transition-colors">
                <Search
                  className="w-4 h-4 text-canvas/50 shrink-0 pointer-events-none"
                  strokeWidth={1.6}
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Procurar ingrediente..."
                  aria-label="Procurar ingrediente"
                  className="w-full min-h-[44px] px-3 bg-transparent text-[14px] text-canvas placeholder:text-canvas/40 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpar pesquisa"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center text-canvas/65 hover:text-canvas cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Categorias de ingredientes"
                className="flex flex-wrap items-center gap-x-5 gap-y-2"
              >
                {INGREDIENT_CATEGORIES.map((category, idx) => {
                  const isSelected = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveCategory(category)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`min-h-[36px] text-[13px] whitespace-nowrap cursor-pointer transition-colors relative py-1 ${
                        isSelected
                          ? 'text-lime font-semibold'
                          : 'text-canvas/55 hover:text-canvas'
                      }`}
                    >
                      {category}
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-lime"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('resultados')}
                  className="min-h-[48px] px-7 rounded-full bg-lime text-olive text-[13.5px] font-semibold inline-flex items-center justify-center gap-2.5 cursor-pointer hover:bg-blush transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>
                    {selectedIds.length > 0 ? `Ver bebidas (${matchCount})` : 'Ver bebidas'}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </motion.button>

                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSelection}
                    className="min-h-[44px] px-4 rounded-full border border-canvas/20 text-[12.5px] text-canvas/80 hover:border-blush hover:text-blush transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Limpar ({selectedIds.length})
                  </button>
                )}
              </div>

              <p className="text-[12px] font-mono text-canvas/50 tabular-nums">
                {selectedIds.length === 0
                  ? 'Roda para explorar ou clica num cartão para adicionar.'
                  : `${selectedIds.length} ${
                      selectedIds.length === 1 ? 'ingrediente escolhido' : 'ingredientes escolhidos'
                    } · ${matchCount} ${
                      matchCount === 1 ? 'bebida compatível' : 'bebidas compatíveis'
                    }`}
              </p>
            </motion.div>
          </div>
        </div>

        {/* RIGHT COLUMN — Dual Counter-Scrolling Rounded Ingredient Columns */}
        <div className="lg:col-span-7 relative lg:h-full">
          {filteredIngredients.length === 0 ? (
            <div className="h-full flex items-center justify-center py-12">
              <div className="w-full py-16 px-6 text-center rounded-[28px] border border-canvas/15 bg-[#141414]">
                <p className="font-display text-[24px] font-medium text-canvas">
                  Nenhum ingrediente corresponde a «{query}».
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveCategory('Todos');
                  }}
                  className="mt-5 min-h-[46px] px-6 rounded-full bg-lime text-[13.5px] font-semibold text-olive hover:bg-blush cursor-pointer transition-colors"
                >
                  Mostrar todos os ingredientes
                </button>
              </div>
            </div>
          ) : isDesktop && !prefersReduced ? (
            <div
              ref={gridViewportRef}
              className="relative h-full w-full overflow-hidden select-none touch-none"
            >
              <div className="relative z-10 grid grid-cols-2 gap-8 h-full">
                {/* Column 1 — glides UP on scroll down */}
                <motion.div
                  initial={{ y: 140, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: EASE }}
                  className="relative h-full"
                >
                  {leftItems.map((item, idx) => (
                    <div
                      key={item.id}
                      ref={(el) => {
                        col1SlotRefs.current[idx] = el;
                      }}
                      className="absolute inset-x-0 top-0 will-change-transform"
                    >
                      <CapabilitySlot
                        item={item}
                        info={
                          ingredientMetaMap.get(item.id) ?? {
                            recipeCount: 0,
                            summary: item.category,
                          }
                        }
                        isSelected={selectedIds.includes(item.id)}
                        onSelect={() => onToggleIngredient(item.id)}
                        suppressClickRef={suppressClickRef}
                      />
                    </div>
                  ))}
                </motion.div>

                {/* Column 2 — glides DOWN in opposite direction, offset above top edge */}
                <motion.div
                  initial={{ y: -140, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: EASE }}
                  className="relative h-full"
                >
                  {rightItems.map((item, idx) => (
                    <div
                      key={item.id}
                      ref={(el) => {
                        col2SlotRefs.current[idx] = el;
                      }}
                      className="absolute inset-x-0 top-0 will-change-transform"
                    >
                      <CapabilitySlot
                        item={item}
                        info={
                          ingredientMetaMap.get(item.id) ?? {
                            recipeCount: 0,
                            summary: item.category,
                          }
                        }
                        isSelected={selectedIds.includes(item.id)}
                        onSelect={() => onToggleIngredient(item.id)}
                        suppressClickRef={suppressClickRef}
                      />
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          ) : (
            /* Mobile, tablet, or reduced-motion staggered 2-column grid */
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 items-start">
              <div className="flex flex-col gap-3.5 sm:gap-5">
                {leftItems.map((item) => (
                  <CapabilitySlot
                    key={item.id}
                    item={item}
                    info={
                      ingredientMetaMap.get(item.id) ?? {
                        recipeCount: 0,
                        summary: item.category,
                      }
                    }
                    isSelected={selectedIds.includes(item.id)}
                    onSelect={() => onToggleIngredient(item.id)}
                    suppressClickRef={suppressClickRef}
                    compact
                  />
                ))}
              </div>
              <div className="flex flex-col gap-3.5 sm:gap-5 pt-8 sm:pt-12">
                {rightItems.map((item) => (
                  <CapabilitySlot
                    key={item.id}
                    item={item}
                    info={
                      ingredientMetaMap.get(item.id) ?? {
                        recipeCount: 0,
                        summary: item.category,
                      }
                    }
                    isSelected={selectedIds.includes(item.id)}
                    onSelect={() => onToggleIngredient(item.id)}
                    suppressClickRef={suppressClickRef}
                    compact
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
