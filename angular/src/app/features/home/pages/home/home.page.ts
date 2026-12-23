import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import { RecipePreferences } from '@features/recipes/data-access/recipe-preferences.store';
import { LearningProgress } from '@features/school/data-access/learning-progress.store';
import { RecipeCard } from '@features/recipes/ui/recipe-card/recipe-card.component';
@Component({
  imports: [RouterLink, RecipeCard],
  templateUrl: './home.page.html',
})
export class Home {
  readonly recipes = inject(RecipeCatalog);
  readonly school = inject(SchoolCatalog);
  readonly preferences = inject(RecipePreferences);
  readonly learning = inject(LearningProgress);
  readonly router = inject(Router);
  readonly progress = computed(() => {
    const all = this.school.techniques();
    const done = this.learning.done();
    return (
      done +
      ' de ' +
      all.length +
      ' aulas concluídas · ' +
      (all.length ? Math.round((100 * done) / all.length) : 0) +
      '% do percurso'
    );
  });
  category(name: string) {
    this.preferences.selectCategory(name);
    void this.router.navigateByUrl('/receitas');
  }
}
