import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'footer[dantasFooter]',
  host: { class: 'footer' },
  imports: [RouterLink],
  templateUrl: './site-footer.component.html',
})
export class SiteFooter {
  readonly generatedAt = input.required<string>();
  readonly favoritesRequested = output<void>();
  date(value: string) {
    return new Date(value).toLocaleDateString('pt-BR');
  }
}
