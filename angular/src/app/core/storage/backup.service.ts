import { Injectable, inject } from '@angular/core';
import { ToastService } from '@core/notifications/toast.service';
import { download } from '@shared/utils/download';
import { normalizeState } from './personal-state.codec';
import { PersonalStateStore } from './personal-state.store';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly store = inject(PersonalStateStore);
  private readonly notifications = inject(ToastService);
  backup(): void {
    download(
      'dantas-cozinha-backup.json',
      JSON.stringify(
        {
          app: 'dantas-cozinha',
          version: 1,
          exportedAt: new Date().toISOString(),
          data: this.store.state(),
        },
        null,
        2,
      ),
      'application/json',
    );
  }
  async restore(
    file: File | undefined,
    recipeIds: ReadonlySet<string>,
    lessonIds: ReadonlySet<string>,
  ): Promise<void> {
    if (!file) return;
    try {
      if (file.size > 1_000_000) throw Error('Arquivo muito grande.');
      const p = JSON.parse(await file.text());
      if (
        p.app !== 'dantas-cozinha' ||
        !p.data ||
        typeof p.data !== 'object' ||
        Array.isArray(p.data)
      )
        throw Error('Formato incompatível.');
      const s = normalizeState(p.data);
      this.store.update({
        ...s,
        favorites: s.favorites.filter((id) => recipeIds.has(id)),
        completedLessons: s.completedLessons.filter((id) => lessonIds.has(id)),
        planner: Object.fromEntries(
          Object.entries(s.planner).filter(
            ([k, id]) => /^[0-6]-(almoco|jantar)$/.test(k) && recipeIds.has(id),
          ),
        ),
      });
      this.notifications.notify('Backup importado com sucesso!');
    } catch (e) {
      this.notifications.notify(
        'Não foi possível importar: ' +
          (e instanceof Error ? e.message : 'Erro desconhecido'),
      );
    }
  }
}
