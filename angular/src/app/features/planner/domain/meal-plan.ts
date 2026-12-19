import type { Recipe } from '@features/recipes/domain/recipe.model';

export const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
export const meals = [
  ['almoco', 'Almoço'],
  ['jantar', 'Jantar'],
] as const;
export interface GroceryItem {
  key: string;
  name: string;
  unit: string;
  quantity: number;
}

export function groceryList(
  planner: Readonly<Record<string, string>>,
  recipes: readonly Recipe[],
): GroceryItem[] {
  const sums = new Map<string, GroceryItem>();
  for (const id of Object.values(planner)) {
    const recipe = recipes.find((r) => r.id === id);
    for (const i of recipe?.ingredients ?? []) {
      if (typeof i === 'string') continue;
      const key =
        i.name.toLocaleLowerCase('pt-BR') +
        '|' +
        i.unit.toLocaleLowerCase('pt-BR');
      const item = sums.get(key) ?? {
        key,
        name: i.name,
        unit: i.unit,
        quantity: 0,
      };
      item.quantity += Number(i.quantity) || 0;
      sums.set(key, item);
    }
  }
  return [...sums.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR'),
  );
}
