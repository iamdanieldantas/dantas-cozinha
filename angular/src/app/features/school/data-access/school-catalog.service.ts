import { Injectable, computed, inject, signal } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { Lesson } from '../domain/lesson.model';

@Injectable({ providedIn: 'root' })
export class SchoolCatalog {
  private readonly loader = inject(PublicDataLoader);
  private readonly lessons = signal<Lesson[]>([]);
  readonly techniques = this.lessons.asReadonly();
  readonly modules = computed(() => {
    const groups = new Map<string, Lesson[]>();
    for (const lesson of this.techniques()) {
      if (!groups.has(lesson.category)) groups.set(lesson.category, []);
      groups.get(lesson.category)!.push(lesson);
    }
    return [...groups].map(([category, lessons]) => ({ category, lessons }));
  });

  async load(): Promise<void> {
    const data = await this.loader.load<{ techniques: Lesson[] }>('school');
    this.lessons.set(data.techniques);
  }
}
