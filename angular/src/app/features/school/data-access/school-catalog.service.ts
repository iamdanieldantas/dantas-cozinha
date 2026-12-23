import { Injectable, computed, inject, signal } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { normal } from '@shared/utils/text';
import { Lesson } from '../domain/lesson.model';

const coverNames: Record<string, string> = {
  'Organização e cultura gastronômica': 'organizacao',
  'Utensílios e equipamentos': 'utensilios',
  'Facas e técnicas de corte': 'facas',
  'Técnicas de cocção': 'coccao',
  'Fundos, molhos e bases culinárias': 'molhos',
  'Ingredientes e sabores': 'sabores',
  'Panificação e confeitaria': 'confeitaria',
  'Boas práticas': 'praticas',
  'Segurança alimentar': 'seguranca',
};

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

  search(query:string,category=''){
    return this.techniques().filter(t=>(!category||t.category===category)&&normal([t.title,t.summary,t.category,...t.lesson.flatMap(s=>[s.heading,s.body]),t.deepDive].join(' ')).includes(normal(query)));
  }
  cover(category:string){return 'assets/school-cover-'+(coverNames[category]||'organizacao')+'.svg'}
  async load(): Promise<void> {
    const data = await this.loader.load<{ techniques: Lesson[] }>('school');
    this.lessons.set(data.techniques);
  }
}
