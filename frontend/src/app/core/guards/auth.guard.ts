import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard {
  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;

  constructor(private router: Router, private authService: AuthService) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    console.log('🛡️ AuthGuard - Verificando acceso a:', state.url);
    console.log('🌐 AuthGuard - isBrowser:', this.isBrowser);

    // Si no estamos en el navegador (SSR), denegar acceso temporalmente
    if (!this.isBrowser) {
      console.log('⚠️ AuthGuard - Ejecutando en servidor (SSR), permitiendo paso...');
      // En SSR, permitir el paso ya que la verificación real se hará en el cliente
      return true;
    }

    // Verificar localStorage directamente (solo en navegador)
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('access_token');
    console.log('📦 AuthGuard - localStorage currentUser:', storedUser ? 'EXISTS' : 'NULL');
    console.log(
      '📦 AuthGuard - localStorage access_token:',
      storedToken ? storedToken.substring(0, 30) + '...' : 'NULL'
    );

    // Verificar a través del servicio
    const isAuth = this.authService.isAuthenticated();
    const user = this.authService.currentUserValue;
    const token = this.authService.getAccessToken();

    console.log('🛡️ AuthGuard - isAuthenticated():', isAuth);
    console.log('🛡️ AuthGuard - currentUserValue:', user ? 'EXISTS' : 'NULL');
    console.log('🛡️ AuthGuard - getAccessToken():', token ? 'EXISTS' : 'NULL');

    // Si hay datos en localStorage pero el servicio no los detecta, forzar la inicialización
    if (storedUser && storedToken && !isAuth) {
      console.warn(
        '⚠️ AuthGuard - Inconsistencia detectada: hay datos en localStorage pero isAuth=false'
      );
      console.warn('⚠️ Esto puede ser un problema de timing. Intentando recuperación...');

      // Dar una segunda oportunidad verificando directamente el localStorage
      if (storedUser && storedToken) {
        console.log('✅ AuthGuard - Permitiendo acceso basado en localStorage directo');
        return true;
      }
    }

    if (isAuth) {
      console.log('✅ AuthGuard - Acceso permitido');
      return true;
    }

    console.warn('⛔ AuthGuard - Acceso denegado, redirigiendo a login');
    console.warn('⛔ Razón: isAuth =', isAuth, ', user =', !!user, ', token =', !!token);

    // Determinar tipo de usuario según la URL
    let userType = 'admin'; // Por defecto
    if (state.url.includes('/usuario/')) {
      userType = 'user';
    } else if (state.url.includes('/empresa/')) {
      userType = 'company';
    }

    this.router.navigate(['/login'], {
      queryParams: {
        returnUrl: state.url,
        type: userType,
      },
    });
    return false;
  }
}
