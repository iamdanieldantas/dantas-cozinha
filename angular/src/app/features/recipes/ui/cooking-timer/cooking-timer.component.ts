import { Component, OnChanges, OnDestroy, input, signal } from '@angular/core';
@Component({
  selector: 'div[dantasCookingTimer]',
  templateUrl: './cooking-timer.component.html',
})
export class CookingTimer implements OnChanges, OnDestroy {
  readonly recipeId = input.required<string>();
  readonly timerMinutes = signal('10');
  readonly status = signal('');
  readonly screenActive = signal(false);
  private timer?: ReturnType<typeof setInterval>;
  private lock?: WakeLockSentinel;
  private destroyed = false;
  ngOnChanges() {
    this.stop();
    void this.release();
    this.status.set('');
  }
  ngOnDestroy() {
    this.destroyed = true;
    this.stop();
    void this.release();
  }
  start() {
    const minutes = Number(this.timerMinutes());
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
      this.status.set('Informe de 1 a 180 minutos.');
      return;
    }
    this.stop();
    const deadline = Date.now() + minutes * 60000;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      this.status.set(
        remaining
          ? 'Restam ' +
              Math.floor(remaining / 60) +
              'm ' +
              String(remaining % 60).padStart(2, '0') +
              's'
          : 'Tempo encerrado!',
      );
      if (!remaining) this.stop();
    };
    tick();
    this.timer = setInterval(tick, 1000);
  }
  stop() {
    clearInterval(this.timer);
    this.timer = undefined;
  }
  cancel() {
    this.stop();
    this.status.set('Timer parado.');
  }
  async release() {
    if (this.lock) {
      const lock = this.lock;
      this.lock = undefined;
      await lock.release().catch(() => {});
    }
    this.screenActive.set(false);
  }
  async screen() {
    if (this.lock) {
      await this.release();
      return;
    }
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (this.destroyed) {
        await lock.release();
        return;
      }
      this.lock = lock;
      this.screenActive.set(true);
      lock.addEventListener('release', () => {
        if (this.lock === lock) {
          this.lock = undefined;
          this.screenActive.set(false);
        }
      });
    } catch {
      this.status.set('Manter tela ativa não está disponível neste navegador.');
    }
  }
}
