export interface Ingredient {
  quantity: number;
  unit: string;
  name: string;
  group?: string;
}
export interface Recipe {
  id: string;
  title: string;
  category: string;
  description: string;
  minutes: number;
  minutesLabel?: string;
  difficulty: string;
  servings: number;
  servingsLabel?: string;
  image: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  imageLicenseUrl?: string;
  emoji?: string;
  ingredients: (Ingredient | string)[];
  steps: string[];
  tip: string;
  source: string;
  sourceName?: string;
  sourceUrl?: string;
  createdAt: string;
  curationStatus?: string;
  verifiedTestClaim?: string;
  recipeVersion?: string;
}
