import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  NavigationEnd,
  NavigationError,
  Router,
  RouterOutlet,
} from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SiteInfo } from '@core/data/site-info.service';
import { RecipePreferences } from '@features/recipes/data-access/recipe-preferences.store';
import { clearRetiredMetrics } from '@core/privacy/local-metrics.service';
import { ToastService } from '@core/notifications/toast.service';
import { SiteHeader } from '@layout/site-header/site-header.component';
import { SiteFooter } from '@layout/site-footer/site-footer.component';
@Component({
  selector: 'dantas-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter],
  templateUrl: './app-shell.component.html',
})
export class AppShell {
  readonly site = inject(SiteInfo);
  readonly preferences = inject(RecipePreferences);
  readonly notifications = inject(ToastService);
  readonly router = inject(Router);
  readonly menu = signal(false);
  constructor() {
    clearRetiredMetrics();
    this.site.load().catch(() => {});
    this.router.events
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((e) => {
        if (e instanceof NavigationEnd) {
          this.menu.set(false);
          window.scrollTo(0, 0);
        }
        if (e instanceof NavigationError)
          this.notifications.notify(
            'Não foi possível carregar a página. Verifique a conexão e tente novamente.',
          );
      });
  }
  favorites() {
    this.preferences.selectCategory('favoritas');
    void this.router.navigateByUrl('/receitas');
  }
}
