import { Component, computed, inject } from '@angular/core';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import { MealPlanStore } from '@features/planner/data-access/meal-plan.store';
import { days, meals } from '@features/planner/domain/meal-plan';
import { BackupService } from '@core/storage/backup.service';
import { ToastService } from '@core/notifications/toast.service';
import { quantity } from '@shared/utils/format';
@Component({ templateUrl: './planner.page.html' })
export class Planner {
  readonly catalog = inject(RecipeCatalog);
  readonly school = inject(SchoolCatalog);
  readonly mealPlan = inject(MealPlanStore);
  readonly backup = inject(BackupService);
  readonly notifications = inject(ToastService);
  readonly days = days;
  readonly meals = meals;
  readonly qty = quantity;
  readonly grocery = this.mealPlan.grocery;
  clear() {
    if (
      Object.keys(this.mealPlan.planner()).length &&
      confirm('Limpar todo o cardápio desta semana?')
    )
      this.mealPlan.resetPlan();
  }
  print() {
    if (!this.grocery().length) {
      this.notifications.notify('Escolha receitas primeiro.');
      return;
    }
    window.print();
  }
  restore(e: Event) {
    const input = e.target as HTMLInputElement;
    void this.backup.restore(
      input.files?.[0],
      new Set(this.catalog.recipes().map((r) => r.id)),
      new Set(this.school.techniques().map((t) => t.id)),
    );
    input.value = '';
  }
}
