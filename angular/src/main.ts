import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppShell } from '@layout/app-shell/app-shell.component';
import { registerServiceWorker } from '@core/pwa/register-service-worker';

bootstrapApplication(AppShell, appConfig).catch((error) =>
  console.error('Falha ao iniciar Dantas Cozinha', error),
);
registerServiceWorker();
