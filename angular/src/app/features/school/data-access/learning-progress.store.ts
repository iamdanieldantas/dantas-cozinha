import { Injectable, computed, inject } from '@angular/core';
import { PersonalStateStore } from '@core/storage/personal-state.store';
import { SchoolCatalog } from './school-catalog.service';

@Injectable({ providedIn: 'root' })
export class LearningProgress {
  private readonly store = inject(PersonalStateStore);
  private readonly catalog = inject(SchoolCatalog);
  readonly completed = computed(() => this.store.state().completedLessons);
  readonly done = computed(
    () =>
      this.catalog.techniques().filter((t) => this.completed().includes(t.id))
        .length,
  );
  readonly percent = computed(() =>
    this.catalog.techniques().length
      ? Math.round((this.done() * 100) / this.catalog.techniques().length)
      : 0,
  );
  readonly next = computed(() =>
    this.catalog.techniques().find((t) => !this.completed().includes(t.id)),
  );

  complete(id: string): void {
    const s = this.store.state();
    this.store.update({
      ...s,
      completedLessons: s.completedLessons.includes(id)
        ? s.completedLessons.filter((x) => x !== id)
        : [...s.completedLessons, id],
    });
  }
  completedIn(category: string): number {
    return this.catalog
      .techniques()
      .filter((t) => t.category === category && this.completed().includes(t.id))
      .length;
  }
}
