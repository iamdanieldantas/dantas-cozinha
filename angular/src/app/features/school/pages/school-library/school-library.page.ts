import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import { LearningProgress } from '@features/school/data-access/learning-progress.store';
import { slug } from '@shared/utils/text';
import { schoolRoute } from '@features/school/domain/school-navigation';
@Component({ imports: [RouterLink], templateUrl: './school-library.page.html' })
export class School {
  readonly catalog = inject(SchoolCatalog);
  readonly learning = inject(LearningProgress);
  readonly category = signal('modulos');
  readonly query = signal('');
  readonly moduleView = computed(
    () => !['modulos', 'todas'].includes(this.category()),
  );
  readonly library = computed(
    () => this.category() === 'modulos' && !this.query().trim(),
  );
  readonly matches = computed(() => this.catalog.search(this.query(),this.moduleView()?this.category():''));
  readonly title = computed(() =>
    this.category() === 'modulos'
      ? 'Resultados da busca'
      : this.category() === 'todas'
        ? 'Todas as aulas'
        : this.category(),
  );
  readonly done = this.learning.done;
  readonly percent = this.learning.percent;
  readonly next = this.learning.next;
  readonly schoolRoute = schoolRoute;
  constructor() {
    const route = inject(ActivatedRoute);
    route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      const category = p.get('category');
      this.category.set(
        category
          ? this.catalog.modules().find((m) => slug(m.category) === category)
              ?.category || 'modulos'
          : route.snapshot.routeConfig?.path === 'tecnicas/todas'
            ? 'todas'
            : 'modulos',
      );
      this.query.set('');
    });
  }
  cover(category:string){return this.catalog.cover(category)}
  completed(category: string) {
    return this.learning.completedIn(category);
  }
}
