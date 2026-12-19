import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title, Meta } from '@angular/platform-browser';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import { LearningProgress } from '@features/school/data-access/learning-progress.store';
import { SchoolBlock } from '@features/school/ui/school-block/school-block.component';
import { LessonNav } from '@features/school/ui/lesson-nav/lesson-nav.component';
import { external } from '@shared/utils/links';
import { paragraphs } from '@shared/utils/text';
import { schoolRoute } from '@features/school/domain/school-navigation';
@Component({
  imports: [RouterLink, SchoolBlock, LessonNav],
  templateUrl: './lesson.page.html',
})
export class LessonPage {
  readonly catalog = inject(SchoolCatalog);
  readonly learning = inject(LearningProgress);
  readonly id = signal('');
  readonly expanded = signal('');
  readonly lesson = computed(() =>
    this.catalog.techniques().find((t) => t.id === this.id()),
  );
  readonly module = computed(() =>
    this.catalog
      .techniques()
      .filter((t) => t.category === this.lesson()?.category),
  );
  readonly index = computed(() =>
    this.module().findIndex((t) => t.id === this.id()),
  );
  readonly prev = computed(() => this.module()[this.index() - 1]?.id);
  readonly next = computed(() => this.module()[this.index() + 1]?.id);
  readonly parent = computed(() =>
    schoolRoute(this.lesson()?.category || 'modulos'),
  );
  readonly paragraphs = paragraphs;
  readonly external = external;
  constructor() {
    const route = inject(ActivatedRoute),
      title = inject(Title),
      meta = inject(Meta);
    route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.id.set(p.get('id') || '');
      this.expanded.set('');
      const lesson = this.lesson();
      title.setTitle(
        (lesson?.title || 'Aula não encontrada') + ' • Escola Dantas',
      );
      meta.updateTag({
        name: 'description',
        content: lesson?.summary || 'Escola Dantas',
      });
      setTimeout(
        () =>
          document
            .querySelector<HTMLElement>('#school-lesson-detail h1')
            ?.focus({ preventScroll: true }),
        0,
      );
    });
  }
  toggle(key: string) {
    this.expanded.update((v) => (v === key ? '' : key));
  }
  anchor(event: Event, id: string) {
    event.preventDefault();
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
        block: 'start',
      });
  }
  number(n: number) {
    return String(n).padStart(2, '0');
  }
}
