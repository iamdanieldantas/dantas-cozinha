import { Component, computed, inject, signal } from '@angular/core';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { CurationCatalog } from '@features/discovery/data-access/curation-catalog.service';
import { RecipePreferences } from '@features/recipes/data-access/recipe-preferences.store';
import { RecipeCard } from '@features/recipes/ui/recipe-card/recipe-card.component';
import { categoryName } from '@features/recipes/domain/recipe-category';
import { external } from '@shared/utils/links';
import { normal } from '@shared/utils/text';
@Component({ imports: [RecipeCard], templateUrl: './recipe-list.page.html' })
export class Recipes {
  readonly catalog = inject(RecipeCatalog);
  readonly curation = inject(CurationCatalog);
  readonly preferences = inject(RecipePreferences);
  readonly query = signal('');
  readonly names = categoryName;
  readonly external = external;
  readonly filters = [
    ['todas', 'Todas'],
    ['entrada', 'Entradas'],
    ['principal', 'Pratos principais'],
    ['sobremesa', 'Sobremesas'],
    ['favoritas', '♥ Favoritas'],
  ];
  readonly matches = computed(() =>
    this.catalog.recipes().filter((r) => {
      const filter = this.preferences.filter();
      return (
        (filter === 'todas' ||
          (filter === 'favoritas' && this.preferences.isFav(r.id)) ||
          r.category === filter) &&
        normal(
          [
            r.title,
            r.description,
            ...r.ingredients.map((i) => (typeof i === 'string' ? i : i.name)),
          ].join(' '),
        ).includes(normal(this.query()))
      );
    }),
  );
}
