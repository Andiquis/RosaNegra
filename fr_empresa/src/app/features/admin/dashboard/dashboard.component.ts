import { Component, OnInit, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService, User } from '../../../core/services/auth.service';
import { SessionService } from '../../../core/services/session.service';
import { CompanyManagementService, Usuario } from '../../../core/services/company-management.service';
import { CompanyManagementComponent } from '../company-management/company-management.component';
import { EmployeeManagementComponent } from '../employee-management/employee-management.component';
import { ScheduleViewerComponent } from '../schedule-viewer/schedule-viewer.component';
import { AttendanceReportComponent } from '../attendance-report/attendance-report.component';
import { PayrollReportComponent } from '../payroll-report/payroll-report.component';
// COMENTADO: Facturación deshabilitada hasta integrar Culqi
// import { BillingService, EstadoFacturacionResponse } from '../../../core/services/billing.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    CompanyManagementComponent, 
    EmployeeManagementComponent, 
    ScheduleViewerComponent,
    AttendanceReportComponent,
    PayrollReportComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  currentTime: string = '';
  sessionInfo: any = null;
  activeView: 'dashboard' | 'companies' | 'users' | 'employees' | 'schedules' | 'attendance' | 'payroll' | 'reports' | 'settings' =
    'dashboard';
  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;

  // COMENTADO: Facturación deshabilitada hasta integrar Culqi
  // billingEstado: EstadoFacturacionResponse | null = null;
  billingEstado: any = null; // Placeholder para evitar errores en template

  // Estado de sesión expirada
  sessionExpired = false;
  private sessionSubscription?: Subscription;

  // Usuarios
  usuarios: Usuario[] = [];
  loadingUsers = false;

  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private router: Router,
    private companyService: CompanyManagementService,
    // COMENTADO: Facturación deshabilitada hasta integrar Culqi
    // private billingService: BillingService
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    console.log('👨‍💼 Admin Dashboard cargando...');
    console.log('🌐 Dashboard - isBrowser:', this.isBrowser);

    // Suscribirse a eventos de sesión expirada
    this.sessionSubscription = this.sessionService.sessionExpired$.subscribe((expired) => {
      this.sessionExpired = expired;
      if (expired) {
        console.warn('⏰ Dashboard: Sesión expirada detectada - Mostrando overlay');
      }
    });

    if (this.isBrowser) {
      // Restaurar vista activa desde localStorage
      const savedView = localStorage.getItem('admin_active_view') as typeof this.activeView;
      if (savedView && ['dashboard', 'companies', 'users', 'employees', 'schedules', 'attendance', 'payroll', 'reports', 'settings'].includes(savedView)) {
        this.activeView = savedView;
        console.log('📌 Vista restaurada desde localStorage:', savedView);
        // Si la vista restaurada es 'users', cargar los usuarios
        if (savedView === 'users') {
          this.loadUsuarios();
        }
      }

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

      if (this.isBrowser && !this.currentUser && !this.sessionExpired) {
        console.warn('No hay usuario, redirigiendo al login...');
        this.router.navigate(['/login'], { queryParams: { type: 'admin' } });
        return;
      }

      // COMENTADO: Facturación deshabilitada hasta integrar Culqi
      // Cargar estado de facturación si tenemos empresaId en la sesión
      // const empresaId = this.sessionInfo?.empresaId;
      // if (empresaId) {
      //   this.billingService.obtenerEstado(empresaId).subscribe({
      //     next: (estado) => (this.billingEstado = estado),
      //     error: (err) => console.error('Error obteniendo estado de facturación', err),
      //   });
      // }
    });

    this.updateTime();
  }

  ngOnDestroy(): void {
    // Limpiar suscripción para evitar memory leaks
    this.sessionSubscription?.unsubscribe();
  }

  /**
   * Navega al login y limpia el estado de sesión expirada
   */
  goToLogin(): void {
    console.log('🔐 Dashboard: Redirigiendo al login...');
    this.sessionService.clearSessionExpired();
    this.router.navigate(['/login'], { queryParams: { type: 'admin' } });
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
    view: 'dashboard' | 'companies' | 'users' | 'employees' | 'schedules' | 'attendance' | 'payroll' | 'reports' | 'settings'
  ): void {
    this.activeView = view;
    // Persistir vista activa en localStorage
    if (this.isBrowser) {
      localStorage.setItem('admin_active_view', view);
      console.log('💾 Vista guardada en localStorage:', view);
    }
    // Cargar usuarios cuando se navega a la vista de usuarios
    if (view === 'users') {
      this.loadUsuarios();
    }
  }

  loadUsuarios(): void {
    this.loadingUsers = true;
    this.companyService.getUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.loadingUsers = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.loadingUsers = false;
      },
    });
  }

  getBreadcrumb(): string {
    const breadcrumbs: Record<string, string> = {
      dashboard: 'Dashboard',
      companies: 'Gestión de Empresas',
      users: 'Usuarios',
      employees: 'Gestión de Empleados',
      schedules: 'Horarios',
      attendance: 'Asistencias',
      payroll: 'Reporte de Pagos',
      reports: 'Reportes',
      settings: 'Configuración',
    };
    return breadcrumbs[this.activeView];
  }
}

