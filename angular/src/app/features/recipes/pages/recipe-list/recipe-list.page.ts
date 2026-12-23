import { Component, inject } from '@angular/core';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { CurationCatalog } from '@features/discovery/data-access/curation-catalog.service';
import { RecipePreferences } from '@features/recipes/data-access/recipe-preferences.store';
import { RecipeCard } from '@features/recipes/ui/recipe-card/recipe-card.component';
import { RecipeFilters } from '@features/recipes/ui/recipe-filters/recipe-filters.component';
import { categoryName } from '@features/recipes/domain/recipe-category';
import { external } from '@shared/utils/links';
@Component({ imports:[RecipeCard,RecipeFilters],templateUrl:'./recipe-list.page.html' })
export class Recipes {
  readonly catalog=inject(RecipeCatalog);
  readonly curation=inject(CurationCatalog);
  readonly preferences=inject(RecipePreferences);
  readonly names=categoryName;
  readonly external=external;
  readonly matches=this.catalog.matches;
}
