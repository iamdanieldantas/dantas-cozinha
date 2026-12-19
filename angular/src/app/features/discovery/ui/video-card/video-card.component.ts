import { Component, input } from '@angular/core';
import { Video } from '@features/discovery/domain/discovery.model';
import { external } from '@shared/utils/links';
import { formatDate } from '@shared/utils/format';
@Component({
  selector: 'article[dantasVideo]',
  host: { class: 'video-card' },
  templateUrl: './video-card.component.html',
})
export class VideoCard {
  readonly video = input.required<Video>();
  readonly isVideo = input.required<boolean>();
  readonly date = formatDate;
  readonly url = external;
}
