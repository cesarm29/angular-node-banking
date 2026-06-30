import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { ApiService } from '../services/api.service';
import { AlertComponent } from '../components/alert.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf, AlertComponent],
  template: `
    <div class="min-h-[70vh] flex items-center justify-center">
      <div class="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-banking-blue">Welcome Back</h1>
          <p class="text-gray-500 mt-2">Sign in to your account</p>
        </div>

        <app-alert [message]="alertMessage" [type]="alertType" (close)="alertMessage = null"/>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" formControlName="email" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none transition-all" placeholder="your@email.com">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" formControlName="password" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-banking-blue focus:border-transparent outline-none transition-all" placeholder="••••••••">
          </div>
          <button type="submit" [disabled]="loginForm.invalid" class="w-full bg-banking-blue hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            Sign In
          </button>
        </form>

        <p class="text-center mt-6 text-gray-500">
          Don't have an account?
          <a routerLink="/register" class="text-banking-blue hover:text-blue-700 font-medium">Register</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  alertMessage: string | null = null;
  alertType: 'success' | 'error' | 'info' = 'error';

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    const { email, password } = this.loginForm.value;
    this.apiService.login(email!, password!).subscribe({
      next: (res) => {
        this.apiService.setToken(res.token);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.alertMessage = err.error?.error || 'Login failed. Please try again.';
        this.alertType = 'error';
      }
    });
  }
}
