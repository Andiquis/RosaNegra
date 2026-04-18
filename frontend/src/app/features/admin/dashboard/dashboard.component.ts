import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService, User } from '../../../core/services/auth.service';
import { CompanyManagementComponent } from '../company-management/company-management.component';
import { EmployeeManagementComponent } from '../employee-management/employee-management.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CompanyManagementComponent, EmployeeManagementComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class AdminDashboardComponent implements OnInit {
  currentUser: User | null = null;
  currentTime: string = '';
  sessionInfo: any = null;
  activeView: 'dashboard' | 'companies' | 'users' | 'employees' | 'reports' | 'settings' =
    'dashboard';
  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;

  constructor(private authService: AuthService, private router: Router) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    console.log('👨‍💼 Admin Dashboard cargando...');
    console.log('🌐 Dashboard - isBrowser:', this.isBrowser);

    if (this.isBrowser) {
      const storedUser = localStorage.getItem('currentUser');
      const storedAccessToken = localStorage.getItem('access_token');
      const storedRefreshToken = localStorage.getItem('refresh_token');

      console.log('📦 LocalStorage - currentUser:', storedUser ? 'EXISTS' : 'NULL');
      console.log('📦 LocalStorage - access_token:', storedAccessToken ? 'EXISTS' : 'NULL');
      console.log('📦 LocalStorage - refresh_token:', storedRefreshToken ? 'EXISTS' : 'NULL');
    }

    this.authService.currentUser.subscribe((user) => {
      this.currentUser = user;
      this.sessionInfo = this.authService.getSessionInfo();

      console.log('👤 Usuario actual:', this.currentUser);
      console.log('📊 Sesión completa:', this.sessionInfo);

      if (this.isBrowser && !this.currentUser) {
        console.warn('⚠️ No hay usuario, redirigiendo al login...');
        this.router.navigate(['/login'], { queryParams: { type: 'admin' } });
      }
    });

    this.updateTime();
  }

  logout(): void {
    console.log('🚪 Dashboard: Iniciando proceso de logout...');
    this.authService.logout().subscribe({
      next: (response) => {
        console.log('✅ Dashboard: Logout completado:', response.message);
        this.router.navigate(['/prelogin']);
      },
      error: (error) => {
        console.error('❌ Dashboard: Error en logout:', error);
        this.router.navigate(['/prelogin']);
      },
    });
  }

  getCurrentTime(): string {
    const now = new Date();
    return now.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getAccessTokenPreview(): string {
    const token = this.authService.getAccessToken();
    if (!token || token.length < 40) return 'No disponible';
    return token.substring(0, 30) + '...' + token.substring(token.length - 10);
  }

  getRefreshTokenPreview(): string {
    const token = this.authService.getRefreshToken();
    if (!token || token.length < 40) return 'No disponible';
    return token.substring(0, 30) + '...' + token.substring(token.length - 10);
  }

  private updateTime(): void {
    this.currentTime = this.getCurrentTime();
  }

  setActiveView(
    view: 'dashboard' | 'companies' | 'users' | 'employees' | 'reports' | 'settings'
  ): void {
    this.activeView = view;
  }

  getBreadcrumb(): string {
    const breadcrumbs = {
      dashboard: 'Dashboard',
      companies: 'Gestión de Empresas',
      users: 'Usuarios',
      employees: 'Gestión de Empleados',
      reports: 'Reportes',
      settings: 'Configuración',
    };
    return breadcrumbs[this.activeView];
  }
}
