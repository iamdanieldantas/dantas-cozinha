import { Injectable, inject, signal, computed } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { RecipeLearning } from './recipe-learning.service';
import { RecipePreferences } from './recipe-preferences.store';
import { subcategoriesOf } from '../domain/recipe-learning';
import { matchRecipe } from '../domain/recipe-filters';
import { Recipe } from '../domain/recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeCatalog {
  private readonly loader = inject(PublicDataLoader);
  private readonly items = signal<Recipe[]>([]);
  readonly recipes = this.items.asReadonly();
  private readonly learning=inject(RecipeLearning);
  private readonly preferences=inject(RecipePreferences);
  readonly matches=computed(()=>this.recipes().filter(r=>matchRecipe(r,this.learning.data().classification[r.id],this.preferences.filters(),this.preferences.isFav(r.id))));
  readonly categories = computed(() => {
    const data = this.learning.data();
    const available = new Map<string, Set<string>>();
    for (const recipe of this.recipes()) {
      const classification = data.classification[recipe.id];
      if (!classification) continue;
      const labels = available.get(classification.category) ?? new Set<string>();
      for (const label of subcategoriesOf(classification)) labels.add(label);
      available.set(classification.category, labels);
    }
    return data.categories.map(({ id, label, subcategories }) => ({
      id, label,
      options: subcategories
        .filter(value => available.get(id)?.has(value))
        .sort((a,b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }))
        .map(value => ({ value, label: value })),
    }));
  });
  readonly selectFields=[
    {field:'difficulty' as const,label:'Dificuldade',options:[['','Todas'],['avancado','Avançada'],['facil','Fácil'],['intermediario','Intermediária']]},
    {field:'time' as const,label:'Tempo de preparo',options:[['','Qualquer tempo'],['30','Até 30 minutos'],['60','Até 1 hora'],['60+','Mais de 1 hora']]},
  ];
  async load(): Promise<void> {
    const data = await this.loader.load<{ recipes: Recipe[] }>('recipes');
    this.items.set(
      [...data.recipes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    );
  }
}
