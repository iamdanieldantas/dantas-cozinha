import { Injectable, inject, signal, computed } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { RecipeLearning } from './recipe-learning.service';
import { RecipePreferences } from './recipe-preferences.store';
import { matchRecipe, ingredientNames, type SearchField } from '../domain/recipe-filters';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import { normal } from '@shared/utils/text';
import { Recipe } from '../domain/recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeCatalog {
  private readonly loader = inject(PublicDataLoader);
  private readonly items = signal<Recipe[]>([]);
  readonly recipes = this.items.asReadonly();
  private readonly learning=inject(RecipeLearning);
  private readonly preferences=inject(RecipePreferences);
  readonly matches=computed(()=>this.recipes().filter(r=>matchRecipe(r,this.learning.data().classification[r.id],this.preferences.filters(),this.preferences.isFav(r.id))));
  readonly ingredients=computed(()=>Array.from(new Map(this.recipes().flatMap(ingredientNames).map(label=>[normal(label),label])).values()).map(label=>({value:label,label})));

  private readonly school=inject(SchoolCatalog);
  readonly categories=computed(()=>[{id:'todas',label:'Todas'},...this.learning.data().categories,{id:'favoritas',label:'♥ Favoritas'}]);
  readonly subcategories=computed(()=>{
    const cat=this.preferences.filters().category;
    const cats=this.learning.data().categories;
    const labels=cat==='todas'||cat==='favoritas'?cats.flatMap(c=>c.subcategories):cats.find(c=>c.id===cat)?.subcategories??[];
    return [...new Set(labels)].map(label=>({value:label,label}));
  });
  readonly techniques=computed(()=>{
    const ids=new Set(Object.values(this.learning.data().classification).flatMap(c=>c.lessons));
    return this.school.techniques().filter(l=>ids.has(l.id)).map(l=>({value:l.id,label:l.title}));
  });
  readonly searchFields=computed<SearchField[]>(()=>[
    {field:'subcategory',label:'Subcategoria',all:'Todas as subcategorias',options:this.subcategories()},
    {field:'ingredient',label:'Ingrediente',all:'Qualquer ingrediente',options:this.ingredients()},
    {field:'technique',label:'Técnica',all:'Todas as técnicas',options:this.techniques()},
  ]);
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
