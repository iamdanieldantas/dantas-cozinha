import { Component, computed, inject } from '@angular/core';
import { DiscoveryCatalog } from '@features/discovery/data-access/discovery-catalog.service';
import { WorkshopCard } from '@features/discovery/ui/workshop-card/workshop-card.component';
@Component({ imports: [WorkshopCard], templateUrl: './workshops.page.html' })
export class Workshops {
  readonly catalog = inject(DiscoveryCatalog);
  readonly events = computed(() => {
    const today = new Date().toLocaleDateString('sv-SE', {
      timeZone: 'America/Sao_Paulo',
    });
    return this.catalog
      .workshops()
      .filter((w) => w.eventDate && w.eventDate >= today)
      .sort((a, b) => a.eventDate!.localeCompare(b.eventDate!));
  });
  readonly schools = computed(() =>
    this.catalog.workshops().filter((w) => !w.eventDate),
  );
}
