import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, NgIf],
  template: `
    <nav class="bg-white shadow-lg border-b border-gray-200">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between h-16">
          <a routerLink="/dashboard" class="flex items-center space-x-2">
            <span class="text-2xl font-bold text-banking-blue">BankingApp</span>
          </a>
          <div class="flex items-center space-x-4" *ngIf="isLoggedIn()">
            <a routerLink="/dashboard" class="text-gray-600 hover:text-banking-blue transition-colors font-medium">Dashboard</a>
            <a routerLink="/transfer" class="text-gray-600 hover:text-banking-blue transition-colors font-medium">Transfer</a>
            <button (click)="logout()" class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors font-medium text-sm">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  `
})
export class HeaderComponent {
  constructor(private apiService: ApiService, private router: Router) {}

  isLoggedIn(): boolean {
    return !!this.apiService.getToken();
  }

  logout(): void {
    this.apiService.clearToken();
    this.router.navigate(['/']);
  }
}
