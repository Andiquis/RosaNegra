                                                    import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { companyAuthGuard, companyNoAuthGuard } from './core/guards/company-auth.guard';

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
    path: 'prelogin',
    loadComponent: () =>
      import('./features/auth/prelogin/prelogin.component').then((m) => m.PreloginComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register/admin',
    loadComponent: () =>
      import('./features/auth/register-admin/register-admin.component').then(
        (m) => m.RegisterAdminComponent
      ),
  },
  {
    path: 'register/company',
    loadComponent: () =>
      import('./features/auth/register-company/register-company.component').then(
        (m) => m.RegisterCompanyComponent
      ),
  },
  {
    path: 'company-login',
    loadComponent: () =>
      import('./features/company-auth/company-login/company-login.component').then(
        (m) => m.CompanyLoginComponent
      ),
    canActivate: [companyNoAuthGuard],
  },
  {
    path: 'company-dashboard',
    loadComponent: () =>
      import('./features/company-auth/company-dashboard/company-dashboard.component').then(
        (m) => m.CompanyDashboardComponent
      ),
    canActivate: [companyAuthGuard],
  },
  {
    path: 'admin/dashboard',
    loadComponent: () =>
      import('./features/admin/dashboard/dashboard.component').then(
        (m) => m.AdminDashboardComponent
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'admin/company-management',
    loadComponent: () =>
      import('./features/admin/company-management/company-management.component').then(
        (m) => m.CompanyManagementComponent
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'admin/employee-management',
    loadComponent: () =>
      import('./features/admin/employee-management/employee-management.component').then(
        (m) => m.EmployeeManagementComponent
      ),
    canActivate: [AuthGuard],
  },
  // Rutas de Solicitudes de Sucursal
  {
    path: 'solicitudes/crear',
    loadComponent: () =>
      import('./features/solicitud-sucursal/components/crear-solicitud.component').then(
        (m) => m.CrearSolicitudComponent
      ),
  },
  {
    path: 'solicitudes/mis-solicitudes',
    loadComponent: () =>
      import('./features/solicitud-sucursal/components/mis-solicitudes.component').then(
        (m) => m.MisSolicitudesComponent
      ),
    canActivate: [AuthGuard],
  },
  // Wildcard route - debe ser la última ruta
  {
    path: '**',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
