import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import type { DrinkCategory } from '../../types/anysip';

export interface EditorialDrinkItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<DrinkCategory, 'Todas'>;
  rightMeta: string;
  captionMeta: string;
  imageSrc: string;
  imageAlt: string;
  tone: string;
  isCutout?: boolean;
  photographer?: string;
}

const DRINK_TONE_MAP: Record<string, string> = {
  'matcha-frutos-silvestres': '#2d4614',
  'cafe-aveia-gelado': '#3a1e12',
  'smoothie-morango-creme': '#5c1e34',
  'matcha-batido-aveia': '#3a5615',
  'mocha-gelado-cacau': '#2c1810',
  'matcha-tonico-gengibre': '#1b3b2b',
  'espresso-tonico-alecrim': '#22318a',
  'spritz-dourado-alecrim': '#5a3812',
  'smoothie-verde-gengibre': '#1f4222',
  'mojito-sem-alcool': '#163b36',
  'gin-pepino-manjericao': '#1e3d2f',
  'matcha-limonada-hortela': '#2f4a17',
  'matcha-cacau-aveia': '#382317',
  'espresso-lima-gelo': '#242b5c',
  'espresso-gengibre-tonica': '#4a2514',
  'latte-banana-cafe': '#462c16',
  'smoothie-banana-cacau': '#3e201a',
  'smoothie-pepino-lima': '#1c4028',
  'smoothie-framboesa-gengibre': '#611b30',
  'gin-frutos-manjericao': '#4f1b38',
  'mule-gengibre-lima': '#263e1c',
};

const CATEGORY_FALLBACK_TONE: Record<Exclude<DrinkCategory, 'Todas'>, string> = {
  Matcha: '#2d4614',
  Cafés: '#3a1e12',
  Smoothies: '#5c1e34',
  Cocktails: '#22318a',
};

export function getDrinkTone(
  recipeId: string,
  category: Exclude<DrinkCategory, 'Todas'>
): string {
  return DRINK_TONE_MAP[recipeId] ?? CATEGORY_FALLBACK_TONE[category];
}

const COLUMNS = 4;
const COL_STAGGER_MS = 42;
const COL_DURATION_MS = 560;

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function buildColumnsPolygon(progress: number[]): string {
  const pts: string[] = ['0% 100%'];
  for (let i = 0; i < progress.length; i++) {
    const topPct = ((1 - (progress[i] ?? 0)) * 100).toFixed(2);
    const x0 = (i / COLUMNS) * 100;
    const x1 = ((i + 1) / COLUMNS) * 100;
    pts.push(`${x0}% ${topPct}%`, `${x1}% ${topPct}%`);
  }
  pts.push('100% 100%');
  return `polygon(${pts.join(', ')})`;
}

interface StageLayer {
  uid: number;
  item: EditorialDrinkItem;
  isInitial: boolean;
}

const StageSlide: React.FC<{
  layer: StageLayer;
  reducedMotion: boolean;
}> = ({ layer, reducedMotion }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    const img = imgRef.current;
    if (!el) return;

    if (layer.isInitial || reducedMotion) {
      el.style.clipPath = 'none';
      if (img) img.style.transform = 'scale(1)';
      return;
    }

    const start = performance.now();
    let rafId = 0;

    el.style.clipPath = buildColumnsPolygon([0, 0, 0, 0]);
    if (img) img.style.transform = 'scale(1.06)';

    const tick = (now: number) => {
      const elapsed = now - start;
      const colVals: number[] = [];
      let allDone = true;

      for (let col = 0; col < COLUMNS; col++) {
        // Right-to-left wave stagger matching moisez.com/work/
        const delay = (COLUMNS - 1 - col) * COL_STAGGER_MS;
        const localT = Math.max(0, Math.min(1, (elapsed - delay) / COL_DURATION_MS));
        if (localT < 1) allDone = false;
        colVals.push(easeOutExpo(localT));
      }

      el.style.clipPath = allDone ? 'none' : buildColumnsPolygon(colVals);

      if (img) {
        const scaleT = Math.max(0, Math.min(1, elapsed / 900));
        const currentScale = 1.06 - 0.06 * easeOutExpo(scaleT);
        img.style.transform = scaleT >= 1 ? 'scale(1)' : `scale(${currentScale.toFixed(4)})`;
      }

      if (!allDone || elapsed < 900) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [layer.isInitial, reducedMotion]);

  const { item } = layer;

  return (
    <div
      ref={containerRef}
      style={{
        zIndex: layer.uid,
        backgroundColor: item.isCutout ? '#141412' : '#0f0f0f',
      }}
      className="absolute inset-0 overflow-hidden will-change-[clip-path]"
    >
      {item.isCutout ? (
        <div
          className="w-full h-full flex items-center justify-center p-6 sm:p-8 md:p-10 relative"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${item.tone} 0%, #121210 78%)`,
          }}
        >
          <img
            ref={imgRef}
            src={item.imageSrc}
            alt={item.imageAlt}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain drop-shadow-[0_24px_42px_rgba(0,0,0,0.65)] will-change-transform"
          />
        </div>
      ) : (
        <img
          ref={imgRef}
          src={item.imageSrc}
          alt={item.imageAlt}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center will-change-transform"
        />
      )}
    </div>
  );
};

interface DrinkEditorialIndexProps {
  items: EditorialDrinkItem[];
  onSelectDrink: (id: string) => void;
  accentTheme?: 'lime' | 'blush';
  renderStageExtra?: (activeItem: EditorialDrinkItem) => React.ReactNode;
  ariaLabel?: string;
}

export const DrinkEditorialIndex: React.FC<DrinkEditorialIndexProps> = ({
  items,
  onSelectDrink,
  accentTheme = 'lime',
  renderStageExtra,
  ariaLabel = 'Índice de bebidas',
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [activeId, setActiveId] = useState<string>(() => items[0]?.id ?? '');
  const uidCounterRef = useRef(1);
  const lastIdRef = useRef<string>(items[0]?.id ?? '');

  const [layers, setLayers] = useState<StageLayer[]>(() =>
    items[0] ? [{ uid: 1, item: items[0], isInitial: true }] : []
  );

  // Sync activeId if items list changes (e.g. filters applied)
  const resolvedActiveItem =
    items.find((it) => it.id === activeId) ?? items[0] ?? null;

  useEffect(() => {
    if (!resolvedActiveItem) {
      setLayers([]);
      lastIdRef.current = '';
      return;
    }

    if (resolvedActiveItem.id !== activeId) {
      setActiveId(resolvedActiveItem.id);
    }

    if (resolvedActiveItem.id === lastIdRef.current) return;

    const isFirstMount = lastIdRef.current === '';
    lastIdRef.current = resolvedActiveItem.id;
    const nextUid = ++uidCounterRef.current;

    setLayers((prev) => [
      ...prev.slice(-3),
      { uid: nextUid, item: resolvedActiveItem, isInitial: isFirstMount },
    ]);

    if (!isFirstMount) {
      const cleanupTimer = window.setTimeout(() => {
        setLayers((prev) =>
          prev.length > 1 ? prev.filter((l) => l.uid >= nextUid) : prev
        );
      }, 1150);
      return () => window.clearTimeout(cleanupTimer);
    }
  }, [resolvedActiveItem, activeId]);

  // Preload all item images cleanly for instant column-wipe transitions
  useEffect(() => {
    items.forEach((it) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = it.imageSrc;
    });
  }, [items]);

  if (!resolvedActiveItem) return null;

  const isBlush = accentTheme === 'blush';

  return (
    <div
      aria-label={ariaLabel}
      className="relative"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(250, 243, 236, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(250, 243, 236, 0.045) 1px, transparent 1px)',
        backgroundSize: '120px 120px',
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left column (sticky on desktop): 4:5 stage frame + two-part mono caption */}
        <div className="hidden md:block md:col-span-5 lg:col-span-4 md:sticky md:top-[88px]">
          <button
            type="button"
            onClick={() => onSelectDrink(resolvedActiveItem.id)}
            aria-label={`Abrir receita de ${resolvedActiveItem.title}`}
            className="group block w-full text-left cursor-pointer focus-visible:outline-none"
          >
            <div className="relative w-full aspect-[4/5] max-h-[calc(100svh-210px)] overflow-hidden bg-[#121210] border border-canvas/15 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              {layers.map((layer) => (
                <StageSlide
                  key={layer.uid}
                  layer={layer}
                  reducedMotion={prefersReducedMotion}
                />
              ))}
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-4 font-mono text-[10.5px] lg:text-[11px] uppercase tracking-[0.04em]">
              <span className="text-canvas/85 leading-snug line-clamp-2">
                {resolvedActiveItem.subtitle}
              </span>
              <span className="text-canvas/55 shrink-0 tabular-nums">
                {resolvedActiveItem.captionMeta}
              </span>
            </div>
          </button>

          {renderStageExtra && (
            <div className="mt-3">{renderStageExtra(resolvedActiveItem)}</div>
          )}
        </div>

        {/* Right column: full editorial index list with vertical curtain tone sweep */}
        <ul className="md:col-span-7 lg:col-span-8 divide-y divide-canvas/15 border-t border-b border-canvas/15">
          {items.map((item) => {
            const isActive = item.id === resolvedActiveItem.id;

            return (
              <li key={item.id} className="relative">
                <button
                  type="button"
                  onMouseEnter={() => setActiveId(item.id)}
                  onFocus={() => setActiveId(item.id)}
                  onClick={() => onSelectDrink(item.id)}
                  className="group relative isolate w-full text-left cursor-pointer overflow-hidden px-3 md:px-5 py-4 md:py-5 lg:py-6 flex flex-col md:flex-row md:items-baseline md:justify-between gap-2 md:gap-6 focus-visible:outline-none"
                >
                  {/* Vertical curtain tone fill (scaleY 0 -> 1 with origin flip) */}
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.tone }}
                    className={`pointer-events-none absolute inset-0 -z-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'scale-y-100 origin-bottom' : 'scale-y-0 origin-top'
                    }`}
                  />

                  <span
                    className={`font-display text-[clamp(1.65rem,3.3vw,3.35rem)] font-medium leading-[1.02] tracking-[-0.035em] transition-colors duration-300 ${
                      isActive
                        ? 'text-canvas'
                        : 'text-canvas/25 group-hover:text-canvas/60'
                    }`}
                  >
                    {item.title}
                  </span>

                  <span
                    className={`font-sans text-[12px] md:text-[13px] whitespace-nowrap shrink-0 md:text-right transition-colors duration-300 tabular-nums ${
                      isActive
                        ? isBlush
                          ? 'text-blush font-medium'
                          : 'text-lime font-medium'
                        : 'text-canvas/30 group-hover:text-canvas/60'
                    }`}
                  >
                    {item.rightMeta}
                  </span>

                  {/* Mobile inline image preview + caption (mirrors moisez.com/work mobile layout) */}
                  <span className="md:hidden mt-2 w-full block">
                    <span
                      className="block relative aspect-[4/3] w-full overflow-hidden border border-canvas/15 bg-[#121210]"
                      style={
                        item.isCutout
                          ? {
                              background: `radial-gradient(circle at 50% 42%, ${item.tone} 0%, #121210 78%)`,
                            }
                          : undefined
                      }
                    >
                      <img
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${
                          item.isCutout
                            ? 'object-contain p-4 drop-shadow-[0_14px_26px_rgba(0,0,0,0.6)]'
                            : 'object-cover'
                        }`}
                      />
                    </span>
                    <span className="mt-2 flex items-center justify-between gap-3 text-[11.5px] font-mono text-canvas/70">
                      <span className="truncate">{item.subtitle}</span>
                      <span className="inline-flex items-center gap-1 text-canvas shrink-0">
                        <span>Ver</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
