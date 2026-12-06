import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { MediaFrame } from '../MediaFrame';
import { getIngredientById } from '../../../data/drinks';
import type { Recipe, ScreenId } from '../../../types/anysip';

const EASE = [0.16, 1, 0.3, 1] as const;

interface RecipeDetailPageProps {
  recipe: Recipe;
  selectedIngredientIds: string[];
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const RecipeDetailPage: React.FC<RecipeDetailPageProps> = ({
  recipe,
  selectedIngredientIds,
  onBack,
  onNavigate,
}) => {
  const [multiplier, setMultiplier] = useState(1);
  const [activeIngredientId, setActiveIngredientId] = useState<string | null>(null);

  const leftIngredients = useMemo(
    () => recipe.ingredients.filter((item) => item.side === 'left'),
    [recipe]
  );
  const rightIngredients = useMemo(
    () => recipe.ingredients.filter((item) => item.side === 'right'),
    [recipe]
  );

  const getYPercent = (index: number, total: number) => {
    if (total <= 1) return 50;
    if (total === 2) return index === 0 ? 30 : 70;
    if (total === 3) return index === 0 ? 18 : index === 1 ? 50 : 82;
    return 15 + (index * 70) / (total - 1);
  };

  const desktopLines = useMemo(() => {
    const lines: { id: string; x1: number; y1: number; cx: number; x2: number; y2: number }[] = [];
    leftIngredients.forEach((item, idx) => {
      const y1 = (getYPercent(idx, leftIngredients.length) / 100) * 520;
      const x2 = 310 + (item.glassAnchor.x / 100) * 380;
      const y2 = (item.glassAnchor.y / 100) * 520;
      lines.push({ id: item.ingredientId, x1: 228, y1, cx: 274, x2: x2 - 6, y2 });
    });
    rightIngredients.forEach((item, idx) => {
      const y1 = (getYPercent(idx, rightIngredients.length) / 100) * 520;
      const x2 = 310 + (item.glassAnchor.x / 100) * 380;
      const y2 = (item.glassAnchor.y / 100) * 520;
      lines.push({ id: item.ingredientId, x1: 772, y1, cx: 726, x2: x2 + 6, y2 });
    });
    return lines;
  }, [leftIngredients, rightIngredients]);

  const mobileLines = useMemo(() => {
    const lines: { id: string; x1: number; y1: number; cx: number; x2: number; y2: number }[] = [];
    leftIngredients.forEach((item, idx) => {
      const y1 = (getYPercent(idx, leftIngredients.length) / 100) * 360;
      const x2 = 108 + (item.glassAnchor.x / 100) * 144;
      const y2 = (item.glassAnchor.y / 100) * 360;
      lines.push({ id: item.ingredientId, x1: 79, y1, cx: 95, x2: x2 - 5, y2 });
    });
    rightIngredients.forEach((item, idx) => {
      const y1 = (getYPercent(idx, rightIngredients.length) / 100) * 360;
      const x2 = 108 + (item.glassAnchor.x / 100) * 144;
      const y2 = (item.glassAnchor.y / 100) * 360;
      lines.push({ id: item.ingredientId, x1: 281, y1, cx: 265, x2: x2 + 5, y2 });
    });
    return lines;
  }, [leftIngredients, rightIngredients]);

  const servingsCount = recipe.servings * multiplier;
  const haveCount = recipe.ingredients.filter((item) =>
    selectedIngredientIds.includes(item.ingredientId)
  ).length;

  return (
    <section
      aria-label={`Detalhe de ${recipe.name}`}
      className="max-w-[1280px] mx-auto px-4 md:px-8 pt-5 pb-24 md:py-10"
    >
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-canvas/15">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-5 rounded-full border border-canvas/25 inline-flex items-center gap-2 text-[13px] font-medium text-canvas hover:bg-lime hover:text-olive hover:border-lime transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          <span>Voltar</span>
        </button>

        <div className="flex items-center gap-3 text-[12.5px] text-canvas/80">
          <span>{recipe.category}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`px-3.5 py-1 rounded-full border ${
              recipe.hasAlcohol
                ? 'border-blush bg-blush font-semibold text-olive'
                : 'border-lime/50 bg-lime/20 text-lime font-medium'
            }`}
          >
            {recipe.alcoholLabel}
          </span>
        </div>
      </div>

      <div className="pt-6 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(2.25rem,4.8vw,4.1rem)] font-bold tracking-[-0.035em] text-canvas leading-[0.98] headline-balance">
            {recipe.name}
          </h1>
          <p className="mt-2.5 font-serif italic text-[19px] md:text-[22px] text-canvas/85 max-w-[56ch] leading-snug">
            {recipe.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px] border-t lg:border-t-0 pt-3 lg:pt-0 border-canvas/15">
          <div>
            <span className="text-canvas/65 mr-1.5">Tempo:</span>
            <span className="font-mono font-medium tabular-nums text-lime">
              {recipe.prepMinutes} min
            </span>
          </div>
          <div>
            <span className="text-canvas/65 mr-1.5">Doses:</span>
            <span className="font-mono font-medium tabular-nums text-canvas">
              {servingsCount} {servingsCount === 1 ? 'dose' : 'doses'}
            </span>
          </div>
          {selectedIngredientIds.length > 0 && (
            <div>
              <span className="text-canvas/65 mr-1.5">Em casa:</span>
              <span className="font-mono font-medium tabular-nums text-lime">
                {haveCount} de {recipe.ingredients.length}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-[32px] border border-canvas/20 bg-white/[0.04] p-4 sm:p-6 md:p-8">
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-canvas/15 text-[11.5px] font-mono text-canvas/70">
          <span>Diagrama de composição</span>
          <span>Toca ou passa sobre um ingrediente</span>
        </div>

        {/* Desktop interactive glass diagram */}
        <div className="hidden md:block relative w-full h-[520px] max-w-[1000px] mx-auto">
          <svg
            viewBox="0 0 1000 520"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
            aria-hidden="true"
          >
            {desktopLines.map((line, idx) => {
              const isHighlighted = activeIngredientId === line.id;
              return (
                <motion.path
                  key={line.id}
                  d={`M ${line.x1} ${line.y1} L ${line.cx} ${line.y1} L ${line.x2} ${line.y2}`}
                  fill="none"
                  stroke={isHighlighted ? '#acc653' : 'rgba(250, 243, 236, 0.5)'}
                  strokeWidth={isHighlighted ? 2 : 1}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.12 + idx * 0.08, ease: EASE }}
                />
              );
            })}
          </svg>

          <div className="absolute left-0 top-0 bottom-0 w-[22.5%] z-30">
            {leftIngredients.map((item, idx) => {
              const ing = getIngredientById(item.ingredientId);
              if (!ing) return null;
              const yPct = getYPercent(idx, leftIngredients.length);
              const inHome = selectedIngredientIds.includes(ing.id);
              const isHighlighted = activeIngredientId === ing.id;

              return (
                <button
                  key={ing.id}
                  type="button"
                  onMouseEnter={() => setActiveIngredientId(ing.id)}
                  onMouseLeave={() => setActiveIngredientId(null)}
                  onFocus={() => setActiveIngredientId(ing.id)}
                  onBlur={() => setActiveIngredientId(null)}
                  onClick={() => setActiveIngredientId(isHighlighted ? null : ing.id)}
                  style={{ top: `${yPct}%`, transform: 'translateY(-50%)' }}
                  className={`absolute left-0 right-0 flex items-center gap-3 p-2 rounded-[20px] border text-left transition-colors duration-150 cursor-pointer ${
                    isHighlighted
                      ? 'border-lime bg-lime text-olive'
                      : inHome
                        ? 'border-lime/60 bg-white/[0.06] text-canvas'
                        : 'border-canvas/20 bg-white/[0.03] hover:border-lime text-canvas'
                  }`}
                >
                  <div className="w-[60px] h-[60px] shrink-0 p-1 flex items-center justify-center">
                    <MediaFrame
                      media={ing.media}
                      surface="transparent"
                      compactMarker
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold leading-tight">{ing.name}</p>
                    <p
                      className={`mt-1 font-mono text-[11.5px] tabular-nums ${
                        isHighlighted ? 'text-olive/90' : 'text-lime'
                      }`}
                    >
                      {item.amount * multiplier} {item.unit}
                    </p>
                    {inHome && (
                      <p
                        className={`mt-0.5 text-[10.5px] inline-flex items-center gap-1 ${
                          isHighlighted ? 'text-olive' : 'text-canvas/85'
                        }`}
                      >
                        <Check className="w-3 h-3" strokeWidth={2.2} />
                        <span>tens</span>
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="absolute left-[31%] right-[31%] top-3 bottom-3 z-10 flex items-center justify-center"
          >
            <MediaFrame media={recipe.media} surface="transparent" className="w-full h-full p-2" />
            {recipe.ingredients.map((item) => {
              const isHighlighted = activeIngredientId === item.ingredientId;
              return (
                <button
                  key={item.ingredientId}
                  type="button"
                  aria-label={getIngredientById(item.ingredientId)?.name}
                  onMouseEnter={() => setActiveIngredientId(item.ingredientId)}
                  onMouseLeave={() => setActiveIngredientId(null)}
                  onClick={() =>
                    setActiveIngredientId(isHighlighted ? null : item.ingredientId)
                  }
                  style={{
                    left: `${item.glassAnchor.x}%`,
                    top: `${item.glassAnchor.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="group absolute w-7 h-7 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={`block w-2.5 h-2.5 rounded-full border transition-all duration-150 ${
                      isHighlighted
                        ? 'border-lime bg-lime scale-125 shadow-[0_0_10px_rgba(172,198,83,0.75)]'
                        : 'border-canvas/90 bg-olive/80 group-hover:border-lime group-hover:bg-lime/75 group-hover:scale-110'
                    }`}
                  />
                </button>
              );
            })}
          </motion.div>

          <div className="absolute right-0 top-0 bottom-0 w-[22.5%] z-30">
            {rightIngredients.map((item, idx) => {
              const ing = getIngredientById(item.ingredientId);
              if (!ing) return null;
              const yPct = getYPercent(idx, rightIngredients.length);
              const inHome = selectedIngredientIds.includes(ing.id);
              const isHighlighted = activeIngredientId === ing.id;

              return (
                <button
                  key={ing.id}
                  type="button"
                  onMouseEnter={() => setActiveIngredientId(ing.id)}
                  onMouseLeave={() => setActiveIngredientId(null)}
                  onFocus={() => setActiveIngredientId(ing.id)}
                  onBlur={() => setActiveIngredientId(null)}
                  onClick={() => setActiveIngredientId(isHighlighted ? null : ing.id)}
                  style={{ top: `${yPct}%`, transform: 'translateY(-50%)' }}
                  className={`absolute left-0 right-0 flex flex-row-reverse items-center gap-3 p-2 rounded-[20px] border text-right transition-colors duration-150 cursor-pointer ${
                    isHighlighted
                      ? 'border-lime bg-lime text-olive'
                      : inHome
                        ? 'border-lime/60 bg-white/[0.06] text-canvas'
                        : 'border-canvas/20 bg-white/[0.03] hover:border-lime text-canvas'
                  }`}
                >
                  <div className="w-[60px] h-[60px] shrink-0 p-1 flex items-center justify-center">
                    <MediaFrame
                      media={ing.media}
                      surface="transparent"
                      compactMarker
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold leading-tight">{ing.name}</p>
                    <p
                      className={`mt-1 font-mono text-[11.5px] tabular-nums ${
                        isHighlighted ? 'text-olive/90' : 'text-lime'
                      }`}
                    >
                      {item.amount * multiplier} {item.unit}
                    </p>
                    {inHome && (
                      <p
                        className={`mt-0.5 text-[10.5px] inline-flex items-center justify-end gap-1 ${
                          isHighlighted ? 'text-olive' : 'text-canvas/85'
                        }`}
                      >
                        <Check className="w-3 h-3" strokeWidth={2.2} />
                        <span>tens</span>
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile interactive glass diagram */}
        <div className="md:hidden relative w-full h-[360px] mx-auto">
          <svg
            viewBox="0 0 360 360"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
            aria-hidden="true"
          >
            {mobileLines.map((line, idx) => {
              const isHighlighted = activeIngredientId === line.id;
              return (
                <motion.path
                  key={line.id}
                  d={`M ${line.x1} ${line.y1} L ${line.cx} ${line.y1} L ${line.x2} ${line.y2}`}
                  fill="none"
                  stroke={isHighlighted ? '#acc653' : 'rgba(250, 243, 236, 0.55)'}
                  strokeWidth={isHighlighted ? 1.6 : 1}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, delay: 0.1 + idx * 0.06, ease: EASE }}
                />
              );
            })}
          </svg>

          <div className="absolute left-0 top-0 bottom-0 w-[22%] z-30">
            {leftIngredients.map((item, idx) => {
              const ing = getIngredientById(item.ingredientId);
              if (!ing) return null;
              const yPct = getYPercent(idx, leftIngredients.length);
              const isHighlighted = activeIngredientId === ing.id;

              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => setActiveIngredientId(isHighlighted ? null : ing.id)}
                  style={{ top: `${yPct}%`, transform: 'translateY(-50%)' }}
                  className={`absolute left-0 right-0 flex flex-col items-start p-1 rounded-2xl border cursor-pointer transition-colors ${
                    isHighlighted
                      ? 'border-lime bg-lime text-olive'
                      : 'border-canvas/25 bg-black/40 text-canvas'
                  }`}
                >
                  <div className="w-full aspect-square p-1 flex items-center justify-center">
                    <MediaFrame
                      media={ing.media}
                      surface="transparent"
                      compactMarker
                      className="w-full h-full"
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-medium leading-tight line-clamp-1 w-full text-left px-0.5">
                    {ing.name}
                  </span>
                  <span
                    className={`font-mono text-[9.5px] tabular-nums px-0.5 ${
                      isHighlighted ? 'text-olive/90' : 'text-lime'
                    }`}
                  >
                    {item.amount * multiplier} {item.unit}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="absolute left-[30%] right-[30%] top-4 bottom-4 z-10 flex items-center justify-center">
            <MediaFrame media={recipe.media} surface="transparent" className="w-full h-full p-1" />
            {recipe.ingredients.map((item) => {
              const isHighlighted = activeIngredientId === item.ingredientId;
              return (
                <button
                  key={item.ingredientId}
                  type="button"
                  aria-label={getIngredientById(item.ingredientId)?.name}
                  onClick={() =>
                    setActiveIngredientId(isHighlighted ? null : item.ingredientId)
                  }
                  style={{
                    left: `${item.glassAnchor.x}%`,
                    top: `${item.glassAnchor.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="group absolute w-6 h-6 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={`block w-2 h-2 rounded-full border transition-all duration-150 ${
                      isHighlighted
                        ? 'border-lime bg-lime scale-125'
                        : 'border-canvas/90 bg-olive/80'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="absolute right-0 top-0 bottom-0 w-[22%] z-30">
            {rightIngredients.map((item, idx) => {
              const ing = getIngredientById(item.ingredientId);
              if (!ing) return null;
              const yPct = getYPercent(idx, rightIngredients.length);
              const isHighlighted = activeIngredientId === ing.id;

              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => setActiveIngredientId(isHighlighted ? null : ing.id)}
                  style={{ top: `${yPct}%`, transform: 'translateY(-50%)' }}
                  className={`absolute left-0 right-0 flex flex-col items-end p-1 rounded-2xl border cursor-pointer transition-colors ${
                    isHighlighted
                      ? 'border-lime bg-lime text-olive'
                      : 'border-canvas/25 bg-black/40 text-canvas'
                  }`}
                >
                  <div className="w-full aspect-square p-1 flex items-center justify-center">
                    <MediaFrame
                      media={ing.media}
                      surface="transparent"
                      compactMarker
                      className="w-full h-full"
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-medium leading-tight line-clamp-1 w-full text-right px-0.5">
                    {ing.name}
                  </span>
                  <span
                    className={`font-mono text-[9.5px] tabular-nums px-0.5 ${
                      isHighlighted ? 'text-olive/90' : 'text-lime'
                    }`}
                  >
                    {item.amount * multiplier} {item.unit}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-canvas/15 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-canvas/70">
          <span>
            Crédito foto: {recipe.media.credit.author} · {recipe.media.credit.source}
          </span>
          <span>{recipe.media.credit.license}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-8">
        <div className="lg:col-span-5 rounded-[28px] border border-canvas/15 p-5 md:p-7 bg-white/[0.04] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-canvas/15">
              <h2 className="font-display text-[24px] font-medium text-canvas">Ingredientes</h2>
              <div className="inline-flex items-center rounded-full border border-canvas/25 p-0.5">
                <button
                  type="button"
                  aria-label="Diminuir doses"
                  onClick={() => setMultiplier((m) => Math.max(1, m - 1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-canvas hover:bg-lime hover:text-olive cursor-pointer transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 font-mono text-[12.5px] tabular-nums text-canvas">
                  {servingsCount} {servingsCount === 1 ? 'dose' : 'doses'}
                </span>
                <button
                  type="button"
                  aria-label="Aumentar doses"
                  onClick={() => setMultiplier((m) => Math.min(6, m + 1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-canvas hover:bg-lime hover:text-olive cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <ul className="divide-y divide-canvas/15 mt-2">
              {recipe.ingredients.map((item) => {
                const ing = getIngredientById(item.ingredientId);
                if (!ing) return null;
                const inHome = selectedIngredientIds.includes(ing.id);
                const isHighlighted = activeIngredientId === ing.id;

                return (
                  <li
                    key={ing.id}
                    onMouseEnter={() => setActiveIngredientId(ing.id)}
                    onMouseLeave={() => setActiveIngredientId(null)}
                    className={`py-3 px-3 -mx-3 rounded-2xl flex items-center justify-between gap-3 transition-colors ${
                      isHighlighted ? 'bg-lime/20' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[14.5px] font-medium text-canvas">
                        {ing.name}
                        {item.note && (
                          <span className="text-canvas/65 font-normal"> · {item.note}</span>
                        )}
                      </p>
                      <p className="text-[12px] text-canvas/70 mt-0.5">
                        {inHome ? 'Tens em casa' : 'Por confirmar na cozinha'}
                      </p>
                    </div>
                    <span className="font-mono text-[14.5px] font-medium tabular-nums text-lime shrink-0">
                      {item.amount * multiplier} {item.unit}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-canvas/15 space-y-2 text-[13px]">
            <div className="flex items-start justify-between gap-4">
              <span className="text-canvas/70">Alergénios</span>
              <span className="font-medium text-canvas text-right">{recipe.allergens}</span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-canvas/70">Etiqueta de álcool</span>
              <span className="font-medium text-blush text-right">{recipe.alcoholLabel}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-[28px] border border-canvas/15 p-5 md:p-7 bg-white/[0.04] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-canvas/15">
              <h2 className="font-display text-[24px] font-medium text-canvas">
                Preparação passo a passo
              </h2>
              <span className="font-mono text-[12px] tabular-nums text-lime">
                {recipe.steps.length} passos · {recipe.prepMinutes} min
              </span>
            </div>

            <ol className="divide-y divide-canvas/15 mt-2">
              {recipe.steps.map((step, idx) => (
                <li key={idx} className="py-4 flex items-baseline gap-4">
                  <span className="font-mono text-[14px] font-medium tabular-nums text-lime shrink-0">
                    0{idx + 1}.
                  </span>
                  <p className="text-[15.5px] leading-relaxed text-canvas">{step}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 pt-5 border-t border-canvas/15 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('seletor')}
              className="min-h-[46px] px-6 rounded-full border border-canvas/35 text-[13.5px] font-medium text-canvas hover:bg-canvas hover:text-olive cursor-pointer transition-colors"
            >
              Alterar ingredientes
            </button>
            <button
              type="button"
              onClick={() => onNavigate('receitas')}
              className="min-h-[46px] px-6 rounded-full bg-lime text-olive text-[13.5px] font-semibold hover:bg-blush cursor-pointer transition-colors"
            >
              Ver todas as receitas
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
