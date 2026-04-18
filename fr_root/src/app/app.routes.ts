import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'superadmin-approval-login',
    loadComponent: () =>
      import('./features/auth/superadmin-approval-login/superadmin-approval-login.component').then(
        (m) => m.SuperadminApprovalLoginComponent
      ),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'dashboard/approve-request/:token',
    loadComponent: () =>
      import('./features/dashboard/approve-request/approve-request.component').then(
        (m) => m.ApproveRequestComponent
      ),
  },
];
