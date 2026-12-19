import { Component, inject } from '@angular/core';
import { LocalMetrics } from '@core/privacy/local-metrics.service';
@Component({
  selector: 'aside[dantasPrivacySettings]',
  host: {
    class: 'privacy-settings shell',
    'aria-label': 'Preferências de privacidade',
  },
  templateUrl: './privacy-settings.component.html',
})
export class PrivacySettings {
  readonly metrics = inject(LocalMetrics);
}
