import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { companyAuthGuard, companyNoAuthGuard } from './core/guards/company-auth.guard';

export const routes: Routes = [
  {
    path: '',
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
    path: 'superadmin-approval-login',
    loadComponent: () =>
      import('./features/auth/superadmin-approval-login/superadmin-approval-login.component').then(
        (m) => m.SuperadminApprovalLoginComponent
      ),
  },
  {
    path: 'error',
    loadComponent: () => import('./features/error/error.component').then((m) => m.ErrorComponent),
  },
  {
    path: 'auth/login',
    redirectTo: 'prelogin',
    pathMatch: 'full',
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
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
    path: 'auth/register',
    redirectTo: 'register',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'usuario/dashboard',
    loadComponent: () =>
      import('./features/usuario/dashboard/dashboard.component').then(
        (m) => m.UsuarioDashboardComponent
      ),
    canActivate: [AuthGuard],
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
    path: 'superadmin/dashboard',
    loadComponent: () =>
      import('./features/superadmin/dashboard/dashboard.component').then(
        (m) => m.SuperadminDashboardComponent
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'superadmin/approve-request/:token',
    loadComponent: () =>
      import('./features/superadmin/approve-admin-request/approve-admin-request.component').then(
        (m) => m.ApproveAdminRequestComponent
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'superadmin/reject-request/:token',
    loadComponent: () =>
      import('./features/superadmin/approve-admin-request/approve-admin-request.component').then(
        (m) => m.ApproveAdminRequestComponent
      ),
    canActivate: [AuthGuard],
  },
  // Rutas de compatibilidad para emails antiguos
  // Capturan el token y redirigen al login de aprobación
  {
    path: 'superadmin/approve/:token',
    loadComponent: () =>
      import('./features/auth/approval-redirect/approval-redirect.component').then(
        (m) => m.ApprovalRedirectComponent
      ),
  },
  {
    path: 'superadmin/reject/:token',
    loadComponent: () =>
      import('./features/auth/approval-redirect/approval-redirect.component').then(
        (m) => m.ApprovalRedirectComponent
      ),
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
  // Wildcard route debe ser la ÚLTIMA ruta
  // Redirige a home solo si la ruta no existe
  {
    path: '**',
    redirectTo: 'prelogin',
    pathMatch: 'full',
  },
];
