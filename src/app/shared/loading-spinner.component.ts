import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="spinner-overlay"><div class="spinner"></div></div>`
})
export class LoadingSpinnerComponent {}
