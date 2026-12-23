import { Injectable, computed, inject, signal } from '@angular/core';
import { defaultFilters } from '../domain/recipe-filters';
import { PersonalStateStore } from '@core/storage/personal-state.store';
import { ToastService } from '@core/notifications/toast.service';

@Injectable({ providedIn: 'root' })
export class RecipePreferences {
  private readonly store = inject(PersonalStateStore);
  private readonly notifications = inject(ToastService);
  readonly favorites = computed(() => this.store.state().favorites);
  readonly notes = computed(() => this.store.state().notes);
  readonly filters = signal(defaultFilters());
  selectCategory(category:string) { this.filters.set({...defaultFilters(),category}); }

  isFav(id: string): boolean {
    return this.favorites().includes(id);
  }
  favorite(id: string): void {
    const s = this.store.state();
    const saved = this.isFav(id);
    this.store.update({
      ...s,
      favorites: saved
        ? s.favorites.filter((x) => x !== id)
        : [...s.favorites, id],
    });
    this.notifications.notify(
      saved ? 'Removido dos favoritos.' : 'Receita salva nos favoritos!',
    );
  }
  note(id: string, text: string): void {
    const s = this.store.state();
    this.store.update({
      ...s,
      notes: { ...s.notes, [id]: text.slice(0, 5000) },
    });
  }
}
