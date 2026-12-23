import { Component, ElementRef, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
@Component({
  selector: 'header[dantasHeader]',
  host: { class: 'header', '(keydown.escape)': 'escape()', '(document:pointerdown)': 'outside($event)' },
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './site-header.component.html',
})
export class SiteHeader {
  readonly menu = input.required<boolean>();
  readonly favoriteCount = input.required<number>();
  readonly toggleMenu = output<void>();
  readonly closeMenu = output<void>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  escape() {
    if (!this.menu()) return;
    this.closeMenu.emit();
    this.host.querySelector<HTMLButtonElement>('#mobile-toggle')?.focus();
  }
  outside(event: PointerEvent) {
    if (this.menu() && !this.host.contains(event.target as Node)) this.closeMenu.emit();
  }
  readonly favoritesRequested = output<void>();
}
