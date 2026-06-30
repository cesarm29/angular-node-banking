import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login.component';
import { RegisterComponent } from './pages/register.component';
import { DashboardComponent } from './pages/dashboard.component';
import { AccountDetailComponent } from './pages/account-detail.component';
import { TransferComponent } from './pages/transfer.component';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'accounts/:id', component: AccountDetailComponent },
  { path: 'transfer', component: TransferComponent },
  { path: '**', redirectTo: '' }
];
