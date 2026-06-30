import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Account } from '../models/account';
import { AlertComponent } from '../components/alert.component';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, AlertComponent],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      <h1 class="text-3xl font-bold text-gray-800">Transfer Money</h1>

      <app-alert [message]="alertMessage" [type]="alertType" (close)="alertMessage = null"/>

      <div class="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <form [formGroup]="transferForm" (ngSubmit)="onSubmit()" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">From Account</label>
            <select formControlName="fromAccountId" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none">
              <option value="">Select an account</option>
              <option *ngFor="let acc of accounts" [value]="acc.id">
                {{ acc.type }} - {{ acc.accountNumber }} ({{ formatBalance(acc.balance.amount, acc.currency) }})
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Destination Account Number</label>
            <input type="text" formControlName="toAccountNumber" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none" placeholder="Enter 10-digit account number">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input type="number" formControlName="amount" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none" placeholder="0.00" step="0.01" min="0.01">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <textarea formControlName="description" rows="3" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none" placeholder="What's this transfer for?"></textarea>
          </div>

          <button type="submit" [disabled]="transferForm.invalid || submitting" class="w-full bg-banking-blue hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {{ submitting ? 'Processing...' : 'Send Transfer' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class TransferComponent implements OnInit {
  accounts: Account[] = [];
  submitting = false;
  alertMessage: string | null = null;
  alertType: 'success' | 'error' | 'info' = 'success';

  transferForm = this.fb.group({
    fromAccountId: ['', Validators.required],
    toAccountNumber: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
    amount: ['', [Validators.required, Validators.min(0.01)]],
    description: ['']
  });

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.apiService.getToken()) {
      this.router.navigate(['/']);
      return;
    }
    this.apiService.getAccounts().subscribe({
      next: (accounts) => this.accounts = accounts
    });
  }

  onSubmit(): void {
    if (this.transferForm.invalid) return;
    this.submitting = true;

    const { fromAccountId, toAccountNumber, amount, description } = this.transferForm.value;
    const selectedAccount = this.accounts.find(a => a.id === fromAccountId);

    if (!selectedAccount) {
      this.alertMessage = 'Please select a valid source account';
      this.alertType = 'error';
      this.submitting = false;
      return;
    }

    this.apiService.createTransaction(fromAccountId!, toAccountNumber!, parseFloat(amount!), selectedAccount.currency, description || '').subscribe({
      next: () => {
        this.alertMessage = 'Transfer completed successfully!';
        this.alertType = 'success';
        this.transferForm.reset();
        this.submitting = false;
      },
      error: (err) => {
        this.alertMessage = err.error?.error || 'Transfer failed. Please try again.';
        this.alertType = 'error';
        this.submitting = false;
      }
    });
  }

  formatBalance(amount: number, currency: string): string {
    const symbols: Record<string, string> = { USD: '$', EUR: '\u20AC', COP: '$' };
    const symbol = symbols[currency] || currency;
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
