import { Injectable, inject, signal } from '@angular/core';
import { ToastService } from '@core/notifications/toast.service';
import { cleanState, normalizeState } from './personal-state.codec';
import { PersonalState } from './personal-state.model';

const STORAGE = 'dantas-cozinha-v1';

function readState(): PersonalState {
  try {
    return normalizeState(JSON.parse(localStorage.getItem(STORAGE) || 'null'));
  } catch {
    return cleanState();
  }
}

/** The single owner of the existing persistent backup/storage contract. */
@Injectable({ providedIn: 'root' })
export class PersonalStateStore {
  private readonly notifications = inject(ToastService);
  private readonly current = signal(readState());
  readonly state = this.current.asReadonly();

  update(next: PersonalState): void {
    this.current.set(next);
    try {
      localStorage.setItem(STORAGE, JSON.stringify(next));
    } catch {
      this.notifications.notify('Não foi possível salvar neste navegador.');
    }
  }
}
