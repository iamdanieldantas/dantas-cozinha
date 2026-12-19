import { Component, input } from '@angular/core';
import { Workshop } from '@features/discovery/domain/discovery.model';
import { external } from '@shared/utils/links';
import { formatDate } from '@shared/utils/format';
@Component({
  selector: 'article[dantasWorkshop]',
  host: { class: 'workshop-card' },
  templateUrl: './workshop-card.component.html',
})
export class WorkshopCard {
  readonly workshop = input.required<Workshop>();
  readonly date = formatDate;
  readonly url = external;
}
