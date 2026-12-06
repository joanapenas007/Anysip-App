export type ScreenId = 'inicio' | 'seletor' | 'resultados' | 'receitas' | 'detalhe' | 'sobre';

export type IngredientCategory =
  | 'Todos'
  | 'Fruta & Verde'
  | 'Café & Chá'
  | 'Bases & Lácteos'
  | 'Extras & Destilados';

export type DrinkCategory = 'Todas' | 'Smoothies' | 'Matcha' | 'Cafés' | 'Cocktails';

export type ResultViewState = 'auto' | 'sucesso' | 'vazio' | 'sem-resultados' | 'erro';

export interface MediaCredit {
  author: string;
  source: string;
  license: string;
  isExample?: boolean;
}

export interface MediaAsset {
  src: string;
  alt: string;
  motif: string;
  credit: MediaCredit;
  objectPosition?: string;
  zoomScale?: number;
  blendMultiply?: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  category: Exclude<IngredientCategory, 'Todos'>;
  featuredOnHome?: boolean;
  media: MediaAsset;
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: number;
  unit: string;
  note?: string;
  side: 'left' | 'right';
  glassAnchor: { x: number; y: number };
}

export interface Recipe {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<DrinkCategory, 'Todas'>;
  prepMinutes: number;
  servings: number;
  hasAlcohol: boolean;
  alcoholLabel: string;
  allergens: string;
  media: MediaAsset;
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface ScoredDrink {
  recipe: Recipe;
  haveCount: number;
  totalCount: number;
  missingNames: string[];
  ratio: number;
}
