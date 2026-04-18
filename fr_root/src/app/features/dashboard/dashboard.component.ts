import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AdminListComponent } from './components/admin-list/admin-list.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, AdminListComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  user: any = null;
  currentTime: string = '';
  activeView: 'dashboard' | 'users' | 'admins' | 'companies' | 'settings' = 'dashboard';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Suscribirse al observable currentUser
    this.authService.currentUser.subscribe((user) => {
      this.user = user;
      if (!user) {
        this.router.navigate(['/login']);
      }
    });

    this.updateTime();
    setInterval(() => this.updateTime(), 60000);
  }

  private updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  setActiveView(view: 'dashboard' | 'users' | 'admins' | 'companies' | 'settings'): void {
    this.activeView = view;
  }

  getBreadcrumb(): string {
    const breadcrumbs = {
      dashboard: 'Panel de Control',
      users: 'Gestión de Usuarios',
      admins: 'Gestión de Administradores',
      companies: 'Gestión de Empresas',
      settings: 'Configuración',
    };
    return breadcrumbs[this.activeView];
  }

  getUserInitials(): string {
    if (!this.user || !this.user.email) return 'SA';
    return this.user.email.substring(0, 2).toUpperCase();
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Error al cerrar sesión:', error);
        this.router.navigate(['/login']);
      },
    });
  }
}
