import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { Account } from '../models/account';

@Component({
  selector: 'app-account-card',
  standalone: true,
  imports: [RouterLink, NgClass],
  template: `
    <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100">
      <div class="flex items-center justify-between mb-4">
        <span class="text-sm font-semibold text-gray-500 uppercase tracking-wide">{{ account.type }}</span>
        <span [ngClass]="{
          'bg-green-100 text-green-800': account.status === 'ACTIVE',
          'bg-yellow-100 text-yellow-800': account.status === 'FROZEN',
          'bg-red-100 text-red-800': account.status === 'CLOSED'
        }" class="px-3 py-1 rounded-full text-xs font-semibold">
          {{ account.status }}
        </span>
      </div>
      <p class="text-lg font-mono text-gray-700 mb-3">{{ account.accountNumber }}</p>
      <p class="text-3xl font-bold text-banking-blue mb-4">
        {{ formatBalance(account.balance.amount, account.currency) }}
      </p>
      <a [routerLink]="['/accounts', account.id]" class="text-banking-blue hover:text-blue-700 font-medium text-sm transition-colors">
        View Details &rarr;
      </a>
    </div>
  `
})
export class AccountCardComponent {
  @Input() account!: Account;

  formatBalance(amount: number, currency: string): string {
    const symbols: Record<string, string> = { USD: '$', EUR: '\u20AC', COP: '$' };
    const symbol = symbols[currency] || currency;
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
