import { Injectable, inject, signal } from '@angular/core';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import { Video, Workshop } from '../domain/discovery.model';

@Injectable({ providedIn: 'root' })
export class DiscoveryCatalog {
  private readonly loader = inject(PublicDataLoader);
  private readonly events = signal<Workshop[]>([]);
  private readonly media = signal<Video[]>([]);
  readonly workshops = this.events.asReadonly();
  readonly videos = this.media.asReadonly();

  async load(): Promise<void> {
    const data = await this.loader.load<{
      workshops: Workshop[];
      videos: Video[];
    }>('discovery');
    this.events.set(data.workshops);
    this.media.set(data.videos);
  }
}
