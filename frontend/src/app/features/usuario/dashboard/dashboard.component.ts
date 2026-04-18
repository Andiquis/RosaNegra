import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService, User } from '../../../core/services/auth.service';

@Component({
  selector: 'app-usuario-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class UsuarioDashboardComponent implements OnInit {
  currentUser: User | null = null;
  currentTime: string = '';
  sessionInfo: any = null;
  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;

  constructor(private authService: AuthService, private router: Router) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    console.log('🏠 Dashboard cargando...');
    console.log('🌐 Dashboard - isBrowser:', this.isBrowser);

    // Solo verificar localStorage si estamos en el navegador
    if (this.isBrowser) {
      // Verificar localStorage directamente
      const storedUser = localStorage.getItem('currentUser');
      const storedAccessToken = localStorage.getItem('access_token');
      const storedRefreshToken = localStorage.getItem('refresh_token');

      console.log('📦 LocalStorage - currentUser:', storedUser ? 'EXISTS' : 'NULL');
      console.log(
        '📦 LocalStorage - access_token:',
        storedAccessToken ? storedAccessToken.substring(0, 50) + '...' : 'NULL'
      );
      console.log(
        '📦 LocalStorage - refresh_token:',
        storedRefreshToken ? storedRefreshToken.substring(0, 50) + '...' : 'NULL'
      );
    }

    // Suscribirse a cambios del usuario
    this.authService.currentUser.subscribe((user) => {
      this.currentUser = user;

      // Obtener información completa de sesión
      this.sessionInfo = this.authService.getSessionInfo();

      console.log('👤 Usuario actual del servicio:', this.currentUser);
      console.log('📊 Sesión completa:', this.sessionInfo);

      // Solo redirigir si estamos en el navegador y no hay usuario
      if (this.isBrowser && !this.currentUser) {
        console.warn('⚠️ No hay usuario en el navegador, redirigiendo al login...');
        this.router.navigate(['/login'], { queryParams: { type: 'user' } });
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
        // Navegar a prelogin incluso si hay error (sesión ya limpiada localmente)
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
    console.log('Access Token completo:', token);
    if (!token || token.length < 40) return 'No disponible';
    return token.substring(0, 30) + '...' + token.substring(token.length - 10);
  }

  getRefreshTokenPreview(): string {
    const token = this.authService.getRefreshToken();
    console.log('Refresh Token completo:', token);
    if (!token || token.length < 40) return 'No disponible';
    return token.substring(0, 30) + '...' + token.substring(token.length - 10);
  }

  private updateTime(): void {
    this.currentTime = this.getCurrentTime();
  }
}
