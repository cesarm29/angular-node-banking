import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Account } from '../models/account';
import { AccountCardComponent } from '../components/account-card.component';
import { AlertComponent } from '../components/alert.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, AccountCardComponent, AlertComponent],
  template: `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <h1 class="text-3xl font-bold text-gray-800">Dashboard</h1>
        <button (click)="showCreateForm = true" class="bg-banking-blue hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-colors font-medium">
          + New Account
        </button>
      </div>

      <app-alert [message]="alertMessage" [type]="alertType" (close)="alertMessage = null"/>

      <div *ngIf="accounts.length > 0" class="bg-gradient-to-r from-banking-blue to-blue-600 rounded-2xl p-6 text-white shadow-lg">
        <p class="text-blue-100 text-sm">Total Balance</p>
        <p class="text-4xl font-bold mt-1">{{ totalBalanceFormatted }}</p>
      </div>

      <div *ngIf="accounts.length === 0" class="text-center py-16 bg-white rounded-2xl shadow-md border border-gray-100">
        <p class="text-5xl mb-4">&#127974;</p>
        <h2 class="text-xl font-semibold text-gray-700 mb-2">No accounts yet</h2>
        <p class="text-gray-500 mb-6">Create your first account to get started</p>
        <button (click)="showCreateForm = true" class="bg-banking-blue hover:bg-blue-700 text-white px-8 py-3 rounded-lg transition-colors font-medium">
          Create Account
        </button>
      </div>

      <div *ngIf="showCreateForm" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" (click)="showCreateForm = false">
        <div class="bg-white rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl" (click)="$event.stopPropagation()">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">Create New Account</h2>
          <form [formGroup]="createForm" (ngSubmit)="createAccount()" class="space-y-5">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
              <select formControlName="type" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none">
                <option value="SAVINGS">Savings</option>
                <option value="CHECKING">Checking</option>
                <option value="CREDIT">Credit</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select formControlName="currency" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none">
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="COP">COP - Colombian Peso</option>
              </select>
            </div>
            <div class="flex space-x-3">
              <button type="button" (click)="showCreateForm = false" class="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium">
                Cancel
              </button>
              <button type="submit" [disabled]="createForm.invalid" class="flex-1 bg-banking-blue hover:bg-blue-700 text-white py-3 rounded-lg transition-colors font-medium disabled:opacity-50">
                Create
              </button>
            </div>
          </form>
        </div>
      </div>

      <div *ngIf="accounts.length > 0">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-gray-700">Your Accounts</h2>
          <a routerLink="/transfer" class="text-banking-blue hover:text-blue-700 font-medium transition-colors">Quick Transfer &rarr;</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <app-account-card *ngFor="let account of accounts" [account]="account"/>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  accounts: Account[] = [];
  showCreateForm = false;
  alertMessage: string | null = null;
  alertType: 'success' | 'error' | 'info' = 'info';

  createForm = this.fb.group({
    type: ['SAVINGS', Validators.required],
    currency: ['USD', Validators.required]
  });

  constructor(
    private apiService: ApiService,
    private router: Router,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    if (!this.apiService.getToken()) {
      this.router.navigate(['/']);
      return;
    }
    this.loadAccounts();
  }

  loadAccounts(): void {
    this.apiService.getAccounts().subscribe({
      next: (accounts) => this.accounts = accounts,
      error: () => this.router.navigate(['/'])
    });
  }

  createAccount(): void {
    if (this.createForm.invalid) return;
    const { type, currency } = this.createForm.value;
    this.apiService.createAccount(type!, currency!).subscribe({
      next: () => {
        this.showCreateForm = false;
        this.alertMessage = 'Account created successfully!';
        this.alertType = 'success';
        this.loadAccounts();
      },
      error: (err) => {
        this.alertMessage = err.error?.error || 'Failed to create account';
        this.alertType = 'error';
      }
    });
  }

  get totalBalanceFormatted(): string {
    if (this.accounts.length === 0) return '$0.00';
    const total = this.accounts.reduce((sum, a) => sum + a.balance.amount, 0);
    return `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
