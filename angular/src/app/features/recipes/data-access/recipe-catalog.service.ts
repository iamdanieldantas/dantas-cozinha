import { Injectable, inject, signal } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { Recipe } from '../domain/recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeCatalog {
  private readonly loader = inject(PublicDataLoader);
  private readonly items = signal<Recipe[]>([]);
  readonly recipes = this.items.asReadonly();

  async load(): Promise<void> {
    const data = await this.loader.load<{ recipes: Recipe[] }>('recipes');
    this.items.set(
      [...data.recipes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    );
  }
}
