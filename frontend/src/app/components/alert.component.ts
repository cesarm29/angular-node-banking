import { Component, Input, Output, EventEmitter, OnDestroy, OnInit } from '@angular/core';
import { NgIf, NgClass } from '@angular/common';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [NgIf, NgClass],
  template: `
    <div *ngIf="message" [ngClass]="{
      'bg-green-100 border-green-500 text-green-700': type === 'success',
      'bg-red-100 border-red-500 text-red-700': type === 'error',
      'bg-blue-100 border-blue-500 text-blue-700': type === 'info'
    }" class="border-l-4 p-4 rounded-lg shadow-sm mb-4 flex justify-between items-start">
      <span>{{ message }}</span>
      <button (click)="dismiss()" class="text-lg leading-none font-bold ml-2 hover:opacity-75">&times;</button>
    </div>
  `
})
export class AlertComponent implements OnInit, OnDestroy {
  @Input() message: string | null = null;
  @Input() type: 'success' | 'error' | 'info' = 'info';
  @Output() close = new EventEmitter<void>();

  private timeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    if (this.message) {
      this.timeout = setTimeout(() => this.dismiss(), 5000);
    }
  }

  ngOnDestroy(): void {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  dismiss(): void {
    this.message = null;
    this.close.emit();
  }
}
