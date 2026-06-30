import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Account } from '../models/account';
import { Transaction } from '../models/transaction';
import { AlertComponent } from '../components/alert.component';

@Component({
  selector: 'app-account-detail',
  standalone: true,
  imports: [CommonModule, AlertComponent],
  template: `
    <div class="space-y-6" *ngIf="account">
      <a (click)="goBack()" class="text-banking-blue hover:text-blue-700 cursor-pointer font-medium">&larr; Back to Dashboard</a>

      <app-alert [message]="alertMessage" [type]="alertType" (close)="alertMessage = null"/>

      <div class="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-gray-800">{{ account.type }} Account</h1>
            <p class="text-gray-500 font-mono mt-1">{{ account.accountNumber }}</p>
          </div>
          <span [ngClass]="{
            'bg-green-100 text-green-800': account.status === 'ACTIVE',
            'bg-yellow-100 text-yellow-800': account.status === 'FROZEN',
            'bg-red-100 text-red-800': account.status === 'CLOSED'
          }" class="px-4 py-1.5 rounded-full text-sm font-semibold">
            {{ account.status }}
          </span>
        </div>

        <div class="bg-gradient-to-r from-banking-blue to-blue-600 rounded-xl p-6 text-white mb-6">
          <p class="text-blue-100 text-sm">Current Balance</p>
          <p class="text-4xl font-bold mt-1">{{ formatBalance(account.balance.amount, account.currency) }}</p>
        </div>

        <div class="flex space-x-4" *ngIf="account.status === 'ACTIVE'">
          <button (click)="freezeAccount()" class="px-6 py-2.5 border-2 border-yellow-500 text-yellow-600 rounded-lg hover:bg-yellow-50 transition-colors font-medium">
            Freeze Account
          </button>
          <button (click)="closeAccount()" class="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium">
            Close Account
          </button>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <h2 class="text-xl font-semibold text-gray-800 mb-6">Transaction History</h2>

        <div *ngIf="transactions.length === 0" class="text-center py-10 text-gray-500">
          No transactions yet
        </div>

        <div class="overflow-x-auto" *ngIf="transactions.length > 0">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="pb-3 text-sm font-semibold text-gray-500 uppercase">Date</th>
                <th class="pb-3 text-sm font-semibold text-gray-500 uppercase">Type</th>
                <th class="pb-3 text-sm font-semibold text-gray-500 uppercase">Description</th>
                <th class="pb-3 text-sm font-semibold text-gray-500 uppercase text-right">Amount</th>
                <th class="pb-3 text-sm font-semibold text-gray-500 uppercase text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of transactions" class="border-b border-gray-100 hover:bg-gray-50">
                <td class="py-4 text-sm text-gray-600">{{ t.createdAt | date:'mediumDate' }}</td>
                <td class="py-4">
                  <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">{{ t.type }}</span>
                </td>
                <td class="py-4 text-sm text-gray-600">{{ t.description || '-' }}</td>
                <td class="py-4 text-sm font-mono text-right">{{ formatBalance(t.amount.amount, t.amount.currency) }}</td>
                <td class="py-4 text-center">
                  <span [ngClass]="{
                    'bg-green-100 text-green-800': t.status === 'COMPLETED',
                    'bg-yellow-100 text-yellow-800': t.status === 'PENDING',
                    'bg-red-100 text-red-800': t.status === 'FAILED'
                  }" class="px-3 py-1 rounded-full text-xs font-semibold">
                    {{ t.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AccountDetailComponent implements OnInit {
  account: Account | null = null;
  transactions: Transaction[] = [];
  alertMessage: string | null = null;
  alertType: 'success' | 'error' | 'info' = 'info';

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.apiService.getToken()) {
      this.router.navigate(['/']);
      return;
    }
    const id = this.route.snapshot.paramMap.get('id')!;
    this.loadAccount(id);
    this.loadTransactions(id);
  }

  loadAccount(id: string): void {
    this.apiService.getAccount(id).subscribe({
      next: (account) => this.account = account,
      error: () => this.router.navigate(['/dashboard'])
    });
  }

  loadTransactions(id: string): void {
    this.apiService.getTransactions(id).subscribe({
      next: (transactions) => this.transactions = transactions
    });
  }

  freezeAccount(): void {
    if (!this.account) return;
    this.apiService.freezeAccount(this.account.id).subscribe({
      next: (account) => {
        this.account = account;
        this.alertMessage = 'Account frozen successfully';
        this.alertType = 'success';
      },
      error: (err) => {
        this.alertMessage = err.error?.error || 'Failed to freeze account';
        this.alertType = 'error';
      }
    });
  }

  closeAccount(): void {
    if (!this.account) return;
    if (!confirm('Are you sure you want to close this account?')) return;
    this.apiService.closeAccount(this.account.id).subscribe({
      next: (account) => {
        this.account = account;
        this.alertMessage = 'Account closed successfully';
        this.alertType = 'success';
      },
      error: (err) => {
        this.alertMessage = err.error?.error || 'Failed to close account';
        this.alertType = 'error';
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  formatBalance(amount: number, currency: string): string {
    const symbols: Record<string, string> = { USD: '$', EUR: '\u20AC', COP: '$' };
    const symbol = symbols[currency] || currency;
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
