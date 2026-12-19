import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
@Component({
  selector: 'header[dantasHeader]',
  host: { class: 'header' },
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './site-header.component.html',
})
export class SiteHeader {
  readonly menu = input.required<boolean>();
  readonly favoriteCount = input.required<number>();
  readonly toggleMenu = output<void>();
  readonly favoritesRequested = output<void>();
}
