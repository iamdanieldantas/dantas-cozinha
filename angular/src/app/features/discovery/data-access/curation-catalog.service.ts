import { Injectable, inject, signal } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { Discovery } from '../domain/discovery.model';

@Injectable({ providedIn: 'root' })
export class CurationCatalog {
  private readonly loader = inject(PublicDataLoader);
  private readonly items = signal<Discovery[]>([]);
  readonly discoveries = this.items.asReadonly();

  async load(): Promise<void> {
    const data = await this.loader.load<{ curatedDiscoveries: Discovery[] }>(
      'curation',
    );
    this.items.set(data.curatedDiscoveries);
  }
}
