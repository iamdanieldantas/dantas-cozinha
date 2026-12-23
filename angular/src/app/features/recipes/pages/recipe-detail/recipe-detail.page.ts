import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { RecipePreferences } from '@features/recipes/data-access/recipe-preferences.store';
import { RecipeCard } from '@features/recipes/ui/recipe-card/recipe-card.component';
import { categoryName } from '@features/recipes/domain/recipe-category';
import { external } from '@shared/utils/links';
import { fallbackRecipeImage } from '@features/recipes/ui/recipe-image-fallback';
import { quantity } from '@shared/utils/format';
import { RecipeLearning } from '@features/recipes/data-access/recipe-learning.service';
import { RecipeStep } from '@features/recipes/ui/recipe-step/recipe-step.component';
import type { StepPhoto } from '@features/recipes/domain/recipe-learning';
import { Ingredient } from '@features/recipes/domain/recipe.model';
@Component({
  imports: [RouterLink, RecipeCard, RecipeStep],
  templateUrl: './recipe-detail.page.html',
})
export class RecipeDetail {
  readonly learning=inject(RecipeLearning);
  readonly classification=computed(()=>this.learning.classification(this.id()));
  readonly stepGuides=computed(()=>this.learning.steps(this.id()));
  readonly lessons=computed(()=>this.learning.lessons(this.id()));
  readonly catalog = inject(RecipeCatalog);
  readonly preferences = inject(RecipePreferences);
  readonly route = inject(ActivatedRoute);
  readonly title = inject(Title);
  readonly meta = inject(Meta);
  readonly id = signal('');
  readonly photos=signal<Record<string,StepPhoto[]>>({});
  readonly recipe = computed(() =>
    this.catalog.recipes().find((r) => r.id === this.id()),
  );
  readonly servings = signal(1);
  readonly names = categoryName;
  readonly quantity = quantity;
  readonly external = external;
  constructor() {
    const destroy = inject(DestroyRef);
    this.route.data.pipe(takeUntilDestroyed(destroy)).subscribe(d=>this.photos.set(d['photos']??{}));
    this.route.paramMap.pipe(takeUntilDestroyed(destroy)).subscribe((p) => {
      this.id.set(p.get('id') ?? '');
      const r = this.recipe();
      this.servings.set(r?.servings || 1);
      this.title.setTitle(
        (r?.title || 'Receita não encontrada') + ' • Dantas Cozinha',
      );
      this.meta.updateTag({
        name: 'description',
        content: r?.description || 'Receitas Dantas Cozinha',
      });
    });
  }
  readonly related = computed(() =>
    this.catalog
      .recipes()
      .filter(
        (x) => x.id !== this.id() && x.category === this.recipe()?.category,
      )
      .slice(0, 2),
  );
  ingredient(i: Ingredient | string): Ingredient | null {
    return typeof i === 'string' ? null : i;
  }
  scale(delta: number) {
    this.servings.update((v) => Math.max(1, Math.min(40, v + delta)));
  }
  readonly photoCredit=(credit?:string)=>credit?.replace(/(?:imagem|foto|fotografia) ilustrativa/gi,"foto de referência");
  readonly fallback = fallbackRecipeImage;
}
