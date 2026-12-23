import { Injectable, inject, signal, computed } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { RecipeLearning } from './recipe-learning.service';
import { RecipePreferences } from './recipe-preferences.store';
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
  readonly categories=computed(()=>this.learning.data().categories.map(c=>({
    id:c.id,label:c.label,
    options:c.subcategories.filter(label=>Object.values(this.learning.data().classification).some(x=>x.category===c.id&&x.subcategory===label)).map(label=>({value:label,label}))
  })));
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
