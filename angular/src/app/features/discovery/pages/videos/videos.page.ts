import { Component, computed, inject } from '@angular/core';
import { DiscoveryCatalog } from '@features/discovery/data-access/discovery-catalog.service';
import { VideoCard } from '@features/discovery/ui/video-card/video-card.component';
@Component({ imports: [VideoCard], templateUrl: './videos.page.html' })
export class Videos {
  readonly catalog = inject(DiscoveryCatalog);
  readonly youtube = computed(() =>
    this.catalog.videos().filter((v) => {
      try {
        return ['youtube.com', 'youtu.be'].includes(
          new URL(v.url).hostname.replace(/^www\./, ''),
        );
      } catch {
        return false;
      }
    }),
  );
  readonly profiles = computed(() =>
    this.catalog.videos().filter((v) => !this.youtube().includes(v)),
  );
}
