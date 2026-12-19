import { Injectable, inject, signal } from '@angular/core';
import { PublicDataLoader } from './public-data-loader.service';

@Injectable({ providedIn: 'root' })
export class SiteInfo {
  private readonly loader = inject(PublicDataLoader);
  private readonly date = signal('');
  readonly generatedAt = this.date.asReadonly();

  async load(): Promise<void> {
    const data = await this.loader.load<{ generatedAt: string }>('site');
    this.date.set(data.generatedAt);
  }
}
