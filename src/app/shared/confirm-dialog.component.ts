import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-backdrop" *ngIf="visible">
      <div class="dialog-box">
        <h3>Confirm Action</h3>
        <ng-content></ng-content>
        <p *ngIf="message">{{ message }}</p>
        <div class="dialog-actions">
          <button class="btn btn-secondary" (click)="cancelled.emit()">Cancel</button>
          <button class="btn btn-danger" (click)="confirmed.emit()">Confirm</button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  @Input() message = '';
  @Input() visible = false;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
