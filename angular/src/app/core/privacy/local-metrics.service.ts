import { Injectable, signal } from '@angular/core';
const METRICS = 'dantas-cozinha-local-metrics-v1',
  CONSENT = 'dantas-cozinha-local-metrics-consent';

@Injectable({ providedIn: 'root' })
export class LocalMetrics {
  private readonly allowed = signal(this.readConsent());
  private readonly status = signal('');
  readonly consent = this.allowed.asReadonly();
  readonly metricStatus = this.status.asReadonly();
  private readConsent() {
    try {
      return localStorage.getItem(CONSENT) === 'yes';
    } catch {
      return false;
    }
  }
  setConsent(yes: boolean) {
    try {
      if (yes) localStorage.setItem(CONSENT, 'yes');
      else {
        localStorage.removeItem(CONSENT);
        localStorage.removeItem(METRICS);
      }
      this.allowed.set(yes);
      this.status.set(
        yes ? 'Métricas locais ativadas.' : 'Métricas desativadas e apagadas.',
      );
    } catch {
      this.status.set('Não foi possível salvar a preferência.');
    }
  }
  clearMetrics() {
    try {
      localStorage.removeItem(METRICS);
      this.status.set('Métricas apagadas.');
    } catch {
      this.status.set('Não foi possível apagar.');
    }
  }
  metric(kind: string) {
    if (!this.consent()) return;
    try {
      const old = JSON.parse(localStorage.getItem(METRICS) || '{}');
      const count = Number.isSafeInteger(old[kind]) ? old[kind] : 0;
      localStorage.setItem(
        METRICS,
        JSON.stringify({ ...old, [kind]: Math.min(count + 1, 1000000) }),
      );
    } catch {}
  }
}
