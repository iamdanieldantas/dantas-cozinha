import { Injectable, computed, inject } from '@angular/core';
import { PersonalStateStore } from '@core/storage/personal-state.store';
import { ToastService } from '@core/notifications/toast.service';
import { Recipe } from '@features/recipes/domain/recipe.model';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { quantity } from '@shared/utils/format';
import { download } from '@shared/utils/download';
import { days, meals, groceryList } from '../domain/meal-plan';

@Injectable({ providedIn: 'root' })
export class MealPlanStore {
  private readonly store = inject(PersonalStateStore);
  private readonly notifications = inject(ToastService);
  private readonly recipes = inject(RecipeCatalog);
  readonly planner = computed(() => this.store.state().planner);
  readonly shoppingChecked = computed(() => this.store.state().shoppingChecked);
  readonly grocery = computed(() =>
    groceryList(this.planner(), this.recipes.recipes()),
  );

  slot(key: string, id: string) {
    const s = this.store.state();
    const planner = { ...s.planner };
    if (id) planner[key] = id;
    else delete planner[key];
    this.store.update({ ...s, planner, shoppingChecked: {} });
  }
  quickAdd(recipe: Recipe) {
    if (!recipe.ingredients.length) {
      this.notifications.notify(
        'Esta receita não tem quantidades cadastradas.',
      );
      return;
    }
    for (let i = 0; i < 7; i++)
      for (const [code] of meals) {
        const key = i + '-' + code;
        if (!this.planner()[key]) {
          this.slot(key, recipe.id);
          this.notifications.notify('Adicionado ao cardápio: ' + days[i] + '.');
          return;
        }
      }
    this.notifications.notify(
      'O cardápio está completo; altere um dia para adicionar.',
    );
  }
  check(key: string, checked: boolean) {
    const s = this.store.state();
    this.store.update({
      ...s,
      shoppingChecked: { ...s.shoppingChecked, [key]: checked },
    });
  }
  resetPlan() {
    this.store.update({
      ...this.store.state(),
      planner: {},
      shoppingChecked: {},
    });
    this.notifications.notify('Cardápio limpo.');
  }
  async copy() {
    const items = this.grocery();
    if (!items.length) {
      this.notifications.notify('Escolha receitas primeiro.');
      return;
    }
    const text =
      'DANTAS COZINHA — LISTA DE COMPRAS\n\n' +
      items
        .map(
          (i) =>
            `[${this.shoppingChecked()[i.key] ? 'x' : ' '}] ${quantity(i.quantity)} ${i.unit} de ${i.name}`,
        )
        .join('\n') +
      '\n';
    try {
      await navigator.clipboard.writeText(text);
      this.notifications.notify('Lista copiada!');
    } catch {
      download('lista-de-compras.txt', text, 'text/plain');
      this.notifications.notify('Lista salva como arquivo.');
    }
  }
}
