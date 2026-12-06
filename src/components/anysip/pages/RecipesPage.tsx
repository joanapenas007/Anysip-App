import React, { useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  DrinkEditorialIndex,
  getDrinkTone,
  type EditorialDrinkItem,
} from '../DrinkEditorialIndex';
import { DRINK_CATEGORIES, getIngredientById } from '../../../data/drinks';
import type { DrinkCategory, Recipe } from '../../../types/anysip';

interface RecipesPageProps {
  recipes: Recipe[];
  selectedIngredientIds: string[];
  initialCategory?: DrinkCategory;
  onSelectDrink: (id: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

export const RecipesPage: React.FC<RecipesPageProps> = ({
  recipes,
  selectedIngredientIds,
  initialCategory = 'Todas',
  onSelectDrink,
  searchInputRef,
}) => {
  const [category, setCategory] = useState<DrinkCategory>(initialCategory);
  const [alcoholFilter, setAlcoholFilter] = useState<'todas' | 'sem-alcool' | 'com-alcool'>('todas');
  const [speedFilter, setSpeedFilter] = useState<'todos' | 'rapidas'>('todos');
  const [query, setQuery] = useState('');
  const internalRef = useRef<HTMLInputElement | null>(null);
  const inputRef = searchInputRef ?? internalRef;

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((recipe) => {
      if (category !== 'Todas' && recipe.category !== category) return false;
      if (alcoholFilter === 'sem-alcool' && recipe.hasAlcohol) return false;
      if (alcoholFilter === 'com-alcool' && !recipe.hasAlcohol) return false;
      if (speedFilter === 'rapidas' && recipe.prepMinutes > 4) return false;

      if (q) {
        const nameMatch = recipe.name.toLowerCase().includes(q);
        const subMatch = recipe.subtitle.toLowerCase().includes(q);
        const ingMatch = recipe.ingredients.some((item) =>
          (getIngredientById(item.ingredientId)?.name ?? '').toLowerCase().includes(q)
        );
        if (!nameMatch && !subMatch && !ingMatch) return false;
      }

      return true;
    });
  }, [recipes, category, alcoholFilter, speedFilter, query]);

  const editorialItems: EditorialDrinkItem[] = useMemo(() => {
    return filteredRecipes.map((recipe) => {
      const haveCount = recipe.ingredients.filter((item) =>
        selectedIngredientIds.includes(item.ingredientId)
      ).length;

      return {
        id: recipe.id,
        title: recipe.name,
        subtitle: recipe.subtitle,
        category: recipe.category,
        rightMeta:
          selectedIngredientIds.length > 0
            ? `tens ${haveCount} de ${recipe.ingredients.length} · ${recipe.category}`
            : `${recipe.category} · ${recipe.alcoholLabel}`,
        captionMeta: `${recipe.prepMinutes} min · ${recipe.ingredients.length} ing.`,
        imageSrc: recipe.media.src,
        imageAlt: recipe.media.alt,
        tone: getDrinkTone(recipe.id, recipe.category),
        isCutout: true,
      };
    });
  }, [filteredRecipes, selectedIngredientIds]);

  return (
    <section
      aria-label="Catálogo de receitas"
      className="max-w-[1360px] mx-auto px-4 md:px-10 pt-6 pb-24 md:py-10 text-canvas"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-canvas/15">
        <div>
          <p className="text-[12px] font-mono font-medium text-blush">Índice editorial · exemplo</p>
          <h1 className="mt-1 font-display text-[clamp(2.2rem,4.5vw,3.8rem)] font-bold leading-[1.0] tracking-[-0.03em] text-canvas headline-balance">
            Catálogo de{' '}
            <em className="font-serif italic font-semibold text-[1.12em] tracking-[-0.015em] text-blush">
              receitas
            </em>
          </h1>
        </div>

        <div className="relative w-full md:w-[275px]">
          <Search
            className="w-4 h-4 text-canvas/60 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Procurar bebida ou ingrediente..."
            aria-label="Procurar receita"
            className="w-full min-h-[46px] pl-10 pr-9 rounded-full border border-canvas/25 bg-white/[0.04] text-[13.5px] text-canvas placeholder:text-canvas/50 focus:border-blush transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar pesquisa"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-canvas/70 hover:text-canvas cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 py-4 border-b border-canvas/15">
        <div
          role="tablist"
          aria-label="Filtrar por tipo de bebida"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {DRINK_CATEGORIES.map((cat) => {
            const isSelected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setCategory(cat)}
                className={`min-h-[44px] px-5 rounded-full text-[13px] whitespace-nowrap shrink-0 border cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? 'border-blush bg-blush font-semibold text-olive'
                    : 'border-canvas/20 bg-white/[0.04] text-canvas/80 hover:border-blush hover:text-canvas'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'todas', label: 'Todas' },
              { id: 'sem-alcool', label: 'Sem álcool' },
              { id: 'com-alcool', label: 'Com álcool' },
            ] as const
          ).map((opt) => {
            const isPressed = alcoholFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isPressed}
                onClick={() => setAlcoholFilter(opt.id)}
                className={`min-h-[44px] px-4 rounded-full text-[12.5px] whitespace-nowrap shrink-0 border cursor-pointer transition-colors duration-150 ${
                  isPressed
                    ? 'border-blush bg-blush font-semibold text-olive'
                    : 'border-canvas/20 bg-white/[0.04] text-canvas/80 hover:border-blush hover:text-canvas'
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={speedFilter === 'rapidas'}
            onClick={() => setSpeedFilter(speedFilter === 'rapidas' ? 'todos' : 'rapidas')}
            className={`min-h-[44px] px-4 rounded-full text-[12.5px] whitespace-nowrap shrink-0 border cursor-pointer transition-colors duration-150 ${
              speedFilter === 'rapidas'
                ? 'border-blush bg-blush font-semibold text-olive'
                : 'border-canvas/20 bg-white/[0.04] text-canvas/80 hover:border-blush hover:text-canvas'
            }`}
          >
            Até 4 min
          </button>
        </div>
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="mt-8 rounded-[32px] border border-canvas/15 bg-white/[0.04] p-8 md:p-14 max-w-2xl">
          <p className="font-mono text-[12px] font-medium text-blush">Sem resultados</p>
          <h2 className="mt-1 font-display text-[26px] font-medium text-canvas">
            Nenhuma receita corresponde aos filtros ativos.
          </h2>
          <p className="mt-2 text-[14.5px] text-canvas/80">
            Altera a categoria, o filtro de álcool ou o termo de pesquisa para veres todas as
            bebidas.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('Todas');
              setAlcoholFilter('todas');
              setSpeedFilter('todos');
              setQuery('');
            }}
            className="mt-6 min-h-[46px] px-6 rounded-full bg-blush text-olive text-[13.5px] font-semibold cursor-pointer hover:bg-lime transition-colors"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <p className="text-[12.5px] font-mono font-medium text-blush tabular-nums">
              {filteredRecipes.length} {filteredRecipes.length === 1 ? 'receita' : 'receitas'}
            </p>
            <span className="hidden md:inline font-mono text-[11px] text-canvas/55">
              Passa o rato sobre uma bebida para ver · Clica para abrir o diagrama
            </span>
          </div>

          <DrinkEditorialIndex
            items={editorialItems}
            onSelectDrink={onSelectDrink}
            accentTheme="blush"
            ariaLabel="Lista editorial de receitas"
          />
        </div>
      )}
    </section>
  );
};
