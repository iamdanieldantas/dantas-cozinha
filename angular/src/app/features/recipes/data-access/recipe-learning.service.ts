import { Injectable, inject, signal } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import type { LearningData } from '../domain/recipe-learning';

@Injectable({providedIn: 'root'})
export class RecipeLearning {
  private readonly loader=inject(PublicDataLoader);
  readonly data=signal<LearningData>({categories:[],classification:{},guides:{}});
  private readonly school=inject(SchoolCatalog);
  classification(id:string){return this.data().classification[id]}
  steps(id:string){return new Map((this.data().guides[id]??[]).map(g=>[g.step,g]))}
  lessons(id:string){const ids=this.classification(id)?.lessons??[];return this.school.techniques().filter(l=>ids.includes(l.id))}
  async load() {
    this.data.set(await this.loader.load<LearningData>('recipe-learning'));
  }
}
