import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '@features/recipes/domain/recipe.model';
import { categoryName } from '@features/recipes/domain/recipe-category';
import { external } from '@shared/utils/links';
import { fallbackRecipeImage } from '@features/recipes/ui/recipe-image-fallback';
import { RecipePreferences } from '@features/recipes/data-access/recipe-preferences.store';
import { MealPlanStore } from '@features/planner/data-access/meal-plan.store';
@Component({
  selector: 'article[dantasRecipeCard]',
  host: { class: 'recipe-card' },
  imports: [RouterLink],
  templateUrl: './recipe-card.component.html',
})
export class RecipeCard {
  readonly recipe = input.required<Recipe>();
  readonly preferences = inject(RecipePreferences);
  readonly mealPlan = inject(MealPlanStore);
  readonly names = categoryName;
  readonly external = external;
  readonly fallback = fallbackRecipeImage;
}
