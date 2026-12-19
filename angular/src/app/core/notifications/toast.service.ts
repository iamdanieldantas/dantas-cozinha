import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly message = signal('');
  private timeout?: ReturnType<typeof setTimeout>;
  readonly toast = this.message.asReadonly();

  notify(message: string): void {
    this.message.set(message);
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => this.message.set(''), 2700);
  }
}
