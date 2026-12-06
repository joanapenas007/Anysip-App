import React, { useMemo } from 'react';
import { AlertCircle, ArrowRight, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  DrinkEditorialIndex,
  getDrinkTone,
  type EditorialDrinkItem,
} from '../DrinkEditorialIndex';
import { BotanicalMotif } from '../MediaFrame';
import { getIngredientById } from '../../../data/drinks';
import type { ResultViewState, ScoredDrink, ScreenId } from '../../../types/anysip';

const EASE = [0.16, 1, 0.3, 1] as const;

interface ResultsPageProps {
  selectedIds: string[];
  scoredDrinks: ScoredDrink[];
  viewState: ResultViewState;
  onSetViewState: (state: ResultViewState) => void;
  onToggleIngredient: (id: string) => void;
  onClearSelection: () => void;
  onLoadSampleSelection: () => void;
  onSelectDrink: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  selectedIds,
  scoredDrinks,
  viewState,
  onSetViewState,
  onToggleIngredient,
  onClearSelection,
  onLoadSampleSelection,
  onSelectDrink,
  onNavigate,
}) => {
  const resolvedState =
    viewState === 'auto'
      ? selectedIds.length === 0
        ? 'vazio'
        : scoredDrinks.length === 0
          ? 'sem-resultados'
          : 'sucesso'
      : viewState;

  const visibleDrinks =
    resolvedState === 'sucesso' && scoredDrinks.length === 0 ? [] : scoredDrinks;

  const scoredMap = useMemo(() => {
    const map = new Map<string, ScoredDrink>();
    visibleDrinks.forEach((d) => map.set(d.recipe.id, d));
    return map;
  }, [visibleDrinks]);

  const editorialItems: EditorialDrinkItem[] = useMemo(() => {
    return visibleDrinks.map(({ recipe, haveCount, totalCount }) => ({
      id: recipe.id,
      title: recipe.name,
      subtitle: recipe.subtitle,
      category: recipe.category,
      rightMeta: `tens ${haveCount} de ${totalCount} · ${recipe.category}`,
      captionMeta: `${recipe.prepMinutes} min · ${recipe.alcoholLabel}`,
      imageSrc: recipe.media.src,
      imageAlt: recipe.media.alt,
      tone: getDrinkTone(recipe.id, recipe.category),
      isCutout: true,
    }));
  }, [visibleDrinks]);

  return (
    <section
      aria-label="Resultados de bebidas"
      className="max-w-[1360px] mx-auto px-4 md:px-10 pt-6 pb-24 md:py-10 text-canvas"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-canvas/15">
        <div>
          <p className="text-[12px] font-mono font-medium text-blush">Combinações encontradas</p>
          <h1 className="mt-1 font-display text-[clamp(2.2rem,4.5vw,3.8rem)] font-bold leading-[1.0] tracking-[-0.03em] text-canvas headline-balance">
            {resolvedState === 'sucesso' ? (
              <>
                Bebidas para o que{' '}
                <em className="font-serif italic font-semibold text-[1.12em] tracking-[-0.015em] text-blush">
                  tens agora
                </em>
              </>
            ) : resolvedState === 'vazio' ? (
              'Sem ingredientes selecionados'
            ) : resolvedState === 'sem-resultados' ? (
              'Nenhuma bebida encontrada'
            ) : (
              'Erro ao carregar sugestões'
            )}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('seletor')}
            className="min-h-[44px] px-5 rounded-full bg-blush text-olive text-[13px] font-semibold hover:bg-lime transition-colors cursor-pointer whitespace-nowrap"
          >
            Editar ingredientes
          </button>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={onClearSelection}
              className="min-h-[44px] px-5 rounded-full border border-blush/45 text-[13px] font-medium text-blush hover:bg-blush hover:text-olive transition-colors cursor-pointer whitespace-nowrap"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 py-4 border-b border-canvas/15">
          <span className="text-[12.5px] font-medium text-canvas/75 mr-1">Em casa:</span>
          {selectedIds.map((id) => {
            const ing = getIngredientById(id);
            if (!ing) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggleIngredient(id)}
                aria-label={`Remover ${ing.name}`}
                className="min-h-[38px] px-3.5 py-1 rounded-full border border-blush/40 bg-white/[0.05] text-[12.5px] font-medium text-canvas inline-flex items-center gap-1.5 hover:bg-blush hover:text-olive hover:border-blush transition-colors cursor-pointer"
              >
                <span>{ing.name}</span>
                <X className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
            );
          })}
        </div>
      )}

      {resolvedState === 'vazio' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: EASE }}
          className="mt-8 rounded-[32px] border border-canvas/15 bg-white/[0.04] p-8 md:p-14 flex flex-col items-start max-w-2xl"
        >
          <div className="p-3 rounded-2xl bg-blush border border-blush mb-5">
            <BotanicalMotif motif="glass-tall" className="w-10 h-10" />
          </div>
          <p className="text-[12px] font-mono font-medium text-blush">Estado vazio</p>
          <h2 className="mt-1 font-display text-[28px] font-medium text-canvas headline-balance">
            Ainda não escolheste ingredientes.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-canvas/80">
            Marca pelo menos um ingrediente do teu frigorífico ou despensa para calcularmos quantos
            ingredientes já tens em cada bebida.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onSetViewState('auto');
                onNavigate('seletor');
              }}
              className="min-h-[46px] px-6 rounded-full bg-blush text-olive text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-lime transition-colors"
            >
              <span>Ir para o seletor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onSetViewState('auto');
                onLoadSampleSelection();
              }}
              className="min-h-[46px] px-6 rounded-full border border-blush/45 text-blush text-[13.5px] font-medium hover:bg-blush hover:text-olive cursor-pointer transition-colors"
            >
              Carregar seleção exemplo
            </button>
          </div>
        </motion.div>
      )}

      {resolvedState === 'sem-resultados' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: EASE }}
          className="mt-8 rounded-[32px] border border-canvas/15 bg-white/[0.04] p-8 md:p-14 flex flex-col items-start max-w-2xl"
        >
          <div className="p-3 rounded-2xl bg-blush border border-blush mb-5">
            <BotanicalMotif motif="glass-coupe" className="w-10 h-10" />
          </div>
          <p className="text-[12px] font-mono font-medium text-blush">Sem resultados</p>
          <h2 className="mt-1 font-display text-[28px] font-medium text-canvas headline-balance">
            Nenhuma receita combina com estes ingredientes.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-canvas/80">
            Experimenta acrescentar uma base líquida (bebida de aveia ou água tónica) ou explora
            todas as receitas disponíveis no catálogo.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onSetViewState('auto');
                onNavigate('seletor');
              }}
              className="min-h-[46px] px-6 rounded-full bg-blush text-olive text-[13.5px] font-semibold cursor-pointer hover:bg-lime transition-colors"
            >
              Ajustar ingredientes
            </button>
            <button
              type="button"
              onClick={() => {
                onSetViewState('auto');
                onNavigate('receitas');
              }}
              className="min-h-[46px] px-6 rounded-full border border-blush/45 text-blush text-[13.5px] font-medium hover:bg-blush hover:text-olive cursor-pointer transition-colors"
            >
              Explorar catálogo completo
            </button>
          </div>
        </motion.div>
      )}

      {resolvedState === 'erro' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: EASE }}
          role="alert"
          className="mt-8 rounded-[32px] border border-blush/35 bg-white/[0.05] text-canvas p-8 md:p-14 flex flex-col items-start max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 font-mono text-[12px] font-medium text-blush">
            <AlertCircle className="w-4 h-4" strokeWidth={2} />
            <span>Estado de erro</span>
          </div>
          <h2 className="mt-2 font-display text-[28px] font-medium headline-balance">
            Não foi possível calcular as combinações.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-canvas/80">
            Ocorreu uma falha temporária ao cruzar os teus ingredientes com o índice de bebidas. Os
            teus ingredientes continuam guardados nesta sessão.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSetViewState('auto')}
              className="min-h-[46px] px-6 rounded-full bg-blush text-olive text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-lime transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tentar novamente</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSetViewState('auto');
                onNavigate('receitas');
              }}
              className="min-h-[46px] px-6 rounded-full border border-blush/45 text-blush text-[13.5px] font-medium hover:bg-blush hover:text-olive cursor-pointer transition-colors"
            >
              Abrir catálogo direto
            </button>
          </div>
        </motion.div>
      )}

      {resolvedState === 'sucesso' && (
        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <p className="text-[14px] text-canvas/85">
              <span className="font-semibold text-blush tabular-nums">
                {visibleDrinks.length}{' '}
                {visibleDrinks.length === 1 ? 'bebida pronta ou próxima' : 'bebidas prontas ou próximas'}
              </span>{' '}
              — ordenadas pelos ingredientes que já tens.
            </p>
            <span className="hidden md:inline font-mono text-[11px] text-canvas/55">
              Passa o rato para ver · Clica para abrir o diagrama
            </span>
          </div>

          <DrinkEditorialIndex
            items={editorialItems}
            onSelectDrink={onSelectDrink}
            accentTheme="blush"
            ariaLabel="Bebidas correspondentes aos ingredientes"
            renderStageExtra={(activeItem) => {
              const scored = scoredMap.get(activeItem.id);
              if (!scored) return null;
              return (
                <div className="pt-3 border-t border-canvas/15">
                  <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
                    <span className="font-mono font-semibold text-blush tabular-nums">
                      tens {scored.haveCount} de {scored.totalCount}
                    </span>
                    <span className="text-canvas/65 truncate">
                      {scored.missingNames.length === 0
                        ? 'tens tudo em casa'
                        : `falta: ${scored.missingNames.join(', ')}`}
                    </span>
                  </div>
                  <div className="mt-2 h-[5px] rounded-full w-full bg-canvas/15 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        scored.ratio === 1 ? 'bg-blush' : 'bg-lime'
                      }`}
                      style={{ width: `${Math.round(scored.ratio * 100)}%` }}
                    />
                  </div>
                </div>
              );
            }}
          />
        </div>
      )}
    </section>
  );
};
