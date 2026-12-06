import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CustomCursor } from './CustomCursor';
import { Header, MobileNav } from './Header';
import { IntroGate } from './IntroGate';
import { INGREDIENTS, RECIPES, SAMPLE_SELECTION, SHOWCASE_ITEMS, getIngredientById } from '../../data/drinks';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { RecipesPage } from './pages/RecipesPage';
import { ResultsPage } from './pages/ResultsPage';
import { SelectorPage } from './pages/SelectorPage';
import type { DrinkCategory, ResultViewState, ScoredDrink, ScreenId } from '../../types/anysip';

export default function AnysipApp() {
  const [showIntro, setShowIntro] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('inicio');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('resultados');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedDrinkId, setSelectedDrinkId] = useState<string>(RECIPES[0]?.id ?? '');
  const [catalogCategory, setCatalogCategory] = useState<DrinkCategory>('Todas');
  const [resultViewState, setResultViewState] = useState<ResultViewState>('auto');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    SHOWCASE_ITEMS.forEach((item) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = item.imageSrc;
    });
  }, []);

  const accentTheme: 'lime' | 'blush' =
    currentScreen === 'resultados' ||
    currentScreen === 'receitas' ||
    currentScreen === 'sobre'
      ? 'blush'
      : 'lime';

  const scoredDrinks: ScoredDrink[] = useMemo(() => {
    if (selectedIds.length === 0) return [];
    return RECIPES.map((recipe) => {
      const totalCount = recipe.ingredients.length;
      const matched = recipe.ingredients.filter((item) =>
        selectedIds.includes(item.ingredientId)
      );
      const missing = recipe.ingredients.filter(
        (item) => !selectedIds.includes(item.ingredientId)
      );
      const haveCount = matched.length;
      return {
        recipe,
        haveCount,
        totalCount,
        missingNames: missing
          .map((item) => getIngredientById(item.ingredientId)?.name)
          .filter((name): name is string => !!name),
        ratio: totalCount > 0 ? haveCount / totalCount : 0,
      };
    })
      .filter((entry) => entry.haveCount > 0)
      .sort((a, b) => {
        if (b.ratio !== a.ratio) return b.ratio - a.ratio;
        if (b.haveCount !== a.haveCount) return b.haveCount - a.haveCount;
        return a.missingNames.length - b.missingNames.length;
      });
  }, [selectedIds]);

  const activeRecipe = useMemo(
    () => RECIPES.find((r) => r.id === selectedDrinkId) ?? RECIPES[0]!,
    [selectedDrinkId]
  );

  const navigate = useCallback(
    (screen: ScreenId) => {
      if (screen !== 'resultados') setResultViewState('auto');
      if (currentScreen !== 'detalhe') setPreviousScreen(currentScreen);
      setCurrentScreen(screen);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [currentScreen]
  );

  const toggleIngredient = useCallback((id: string) => {
    setResultViewState('auto');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const clearSelection = useCallback(() => {
    setResultViewState('auto');
    setSelectedIds([]);
  }, []);

  const loadSampleSelection = useCallback(() => {
    setResultViewState('auto');
    setSelectedIds(SAMPLE_SELECTION);
  }, []);

  const openDrinkDetail = useCallback(
    (id: string) => {
      if (currentScreen !== 'detalhe') setPreviousScreen(currentScreen);
      setSelectedDrinkId(id);
      setCurrentScreen('detalhe');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [currentScreen]
  );

  const inspectResultState = useCallback(
    (state: Exclude<ResultViewState, 'auto'>) => {
      if (state === 'sucesso' && selectedIds.length === 0) {
        setSelectedIds(SAMPLE_SELECTION);
      }
      setResultViewState(state);
      navigate('resultados');
    },
    [navigate, selectedIds.length]
  );

  useEffect(() => {
    if (showIntro) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        if (currentScreen === 'detalhe') navigate(previousScreen);
        return;
      }

      if (isEditing) return;

      if (e.key === '1') navigate('inicio');
      else if (e.key === '2') navigate('seletor');
      else if (e.key === '3') navigate('resultados');
      else if (e.key === '4') navigate('receitas');
      else if (e.key === '5') navigate('sobre');
      else if (e.key === '/') {
        e.preventDefault();
        if (currentScreen !== 'seletor' && currentScreen !== 'receitas') {
          navigate('seletor');
        }
        setTimeout(() => searchInputRef.current?.focus(), 60);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showIntro, currentScreen, navigate, previousScreen]);

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor accentTheme={accentTheme} />
      <div className="relative min-h-screen bg-[#0b0b0b] text-canvas">
        {(currentScreen === 'seletor' || currentScreen === 'sobre') && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-dots-texture"
          />
        )}

        <AnimatePresence>
          {showIntro && (
            <IntroGate
              key="anysip-intro-gate"
              onEnterComplete={() => {
                setShowIntro(false);
                setCurrentScreen('inicio');
              }}
            />
          )}
        </AnimatePresence>

        <motion.div
          initial={false}
          animate={{
            opacity: showIntro ? 0 : 1,
            y: showIntro ? 16 : 0,
            scale: showIntro ? 0.985 : 1,
          }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 min-h-screen flex flex-col"
        >
          <Header
            currentScreen={currentScreen}
            onNavigate={navigate}
            selectedCount={selectedIds.length}
            matchCount={scoredDrinks.length}
            onBackFromDetail={() => navigate(previousScreen)}
            accentTheme={accentTheme}
          />

          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentScreen}-${currentScreen === 'detalhe' ? selectedDrinkId : ''}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {currentScreen === 'inicio' && (
                  <HomePage
                    selectedIds={selectedIds}
                    onNavigate={navigate}
                    onSelectDrink={openDrinkDetail}
                    matchCount={scoredDrinks.length}
                  />
                )}

                {currentScreen === 'seletor' && (
                  <SelectorPage
                    ingredients={INGREDIENTS}
                    selectedIds={selectedIds}
                    onToggleIngredient={toggleIngredient}
                    onClearSelection={clearSelection}
                    onNavigate={navigate}
                    matchCount={scoredDrinks.length}
                    searchInputRef={searchInputRef}
                  />
                )}

                {currentScreen === 'resultados' && (
                  <ResultsPage
                    selectedIds={selectedIds}
                    scoredDrinks={scoredDrinks}
                    viewState={resultViewState}
                    onSetViewState={setResultViewState}
                    onToggleIngredient={toggleIngredient}
                    onClearSelection={clearSelection}
                    onLoadSampleSelection={loadSampleSelection}
                    onSelectDrink={openDrinkDetail}
                    onNavigate={navigate}
                  />
                )}

                {currentScreen === 'receitas' && (
                  <RecipesPage
                    recipes={RECIPES}
                    selectedIngredientIds={selectedIds}
                    initialCategory={catalogCategory}
                    onSelectDrink={openDrinkDetail}
                    searchInputRef={searchInputRef}
                  />
                )}

                {currentScreen === 'detalhe' && (
                  <RecipeDetailPage
                    recipe={activeRecipe}
                    selectedIngredientIds={selectedIds}
                    onBack={() => navigate(previousScreen)}
                    onNavigate={navigate}
                  />
                )}

                {currentScreen === 'sobre' && (
                  <AboutPage
                    onInspectResultState={inspectResultState}
                    onNavigate={navigate}
                    onReplayIntro={() => setShowIntro(true)}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="hidden md:block border-t border-canvas/15 bg-[#0b0b0b]/90 backdrop-blur-sm">
            <div className="max-w-[1280px] mx-auto px-8 py-5 flex items-center justify-between text-[12px] text-canvas/70">
              <span>anysip · smoothies, matcha, cafés e cocktails · exemplo</span>
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setShowIntro(true)}
                  className={`underline underline-offset-4 cursor-pointer transition-colors ${
                    accentTheme === 'blush' ? 'hover:text-blush' : 'hover:text-lime'
                  }`}
                >
                  Rever entrada
                </button>
                <button
                  type="button"
                  onClick={() => navigate('sobre')}
                  className={`underline underline-offset-4 cursor-pointer transition-colors ${
                    accentTheme === 'blush' ? 'hover:text-blush' : 'hover:text-lime'
                  }`}
                >
                  Créditos e estados
                </button>
              </div>
            </div>
          </footer>

          <MobileNav
            currentScreen={currentScreen}
            onNavigate={navigate}
            accentTheme={accentTheme}
          />
        </motion.div>
      </div>
    </MotionConfig>
  );
}
