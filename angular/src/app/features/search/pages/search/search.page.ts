import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import { normal } from '@shared/utils/text';
import { score } from '@features/search/domain/search-score';
@Component({ imports: [RouterLink], templateUrl: './search.page.html' })
export class Search {
  readonly recipes = inject(RecipeCatalog);
  readonly school = inject(SchoolCatalog);
  readonly query = signal('');
  readonly kind = signal('todos');
  readonly filters = [
    ['todos', 'Tudo'],
    ['receitas', 'Receitas'],
    ['aulas', 'Aulas'],
  ];
  readonly matches = computed(() => {
    const words = normal(this.query()).split(/\s+/).filter(Boolean);
    const result: {
      kind: string;
      id: string;
      title: string;
      description: string;
      score: number;
    }[] = [];
    if (this.kind() !== 'aulas')
      for (const r of this.recipes.recipes()) {
        const rank = score(
          r.title,
          r.description,
          r.ingredients
            .map((i) => (typeof i === 'string' ? i : i.name))
            .join(' '),
          words,
        );
        if (rank)
          result.push({
            kind: 'receita',
            id: r.id,
            title: r.title,
            description: r.description,
            score: rank,
          });
      }
    if (this.kind() !== 'receitas')
      for (const t of this.school.techniques()) {
        const rank = score(
          t.title,
          t.summary,
          [
            t.category,
            t.why,
            t.practice,
            ...t.lesson.flatMap((s) => [s.heading, s.body]),
          ].join(' '),
          words,
        );
        if (rank)
          result.push({
            kind: 'aula',
            id: t.id,
            title: t.title,
            description: t.summary,
            score: rank,
          });
      }
    return result.sort(
      (a, b) => b.score - a.score || a.title.localeCompare(b.title, 'pt-BR'),
    );
  });
}
