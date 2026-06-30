import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse } from '../models/auth-response';
import { Account } from '../models/account';
import { Transaction } from '../models/transaction';
import { BankUser } from '../models/bank-user';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = '/api';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, { email, password });
  }

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/register`, { name, email, password });
  }

  getAccounts(): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.baseUrl}/accounts`, { headers: this.authHeaders() });
  }

  getAccount(id: string): Observable<Account> {
    return this.http.get<Account>(`${this.baseUrl}/accounts/${id}`, { headers: this.authHeaders() });
  }

  createAccount(type: string, currency: string): Observable<Account> {
    return this.http.post<Account>(`${this.baseUrl}/accounts`, { type, currency }, { headers: this.authHeaders() });
  }

  freezeAccount(id: string): Observable<Account> {
    return this.http.post<Account>(`${this.baseUrl}/accounts/${id}/freeze`, {}, { headers: this.authHeaders() });
  }

  closeAccount(id: string): Observable<Account> {
    return this.http.post<Account>(`${this.baseUrl}/accounts/${id}/close`, {}, { headers: this.authHeaders() });
  }

  createTransaction(fromAccountId: string, toAccountId: string, amount: number, currency: string, description: string): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/transactions`, { fromAccountId, toAccountId, amount, currency, description }, { headers: this.authHeaders() });
  }

  getTransactions(accountId: string): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.baseUrl}/transactions?accountId=${accountId}`, { headers: this.authHeaders() });
  }

  getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  setToken(token: string): void {
    localStorage.setItem('jwt_token', token);
  }

  clearToken(): void {
    localStorage.removeItem('jwt_token');
  }

  private authHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }
}
