import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { CompanyAuthService } from '../services/company-auth.service';

/**
 * Guard para proteger rutas de empresas
 * Verifica que exista una sesión activa de empresa
 */
export const companyAuthGuard: CanActivateFn = (route, state) => {
  const companyAuthService = inject(CompanyAuthService);
  const router = inject(Router);

  console.log('🛡️ [CompanyAuthGuard] Verificando acceso a:', state.url);

  if (companyAuthService.isCompanyAuthenticated()) {
    console.log('✅ [CompanyAuthGuard] Acceso permitido');
    return true;
  }

  console.warn('⛔ [CompanyAuthGuard] Acceso denegado, redirigiendo a login');

  // Redirigir al login de empresa con returnUrl
  router.navigate(['/company-login'], {
    queryParams: { returnUrl: state.url },
  });

  return false;
};

/**
 * Guard para redirigir si ya hay sesión activa de empresa
 * Útil para la página de login
 */
export const companyNoAuthGuard: CanActivateFn = (route, state) => {
  const companyAuthService = inject(CompanyAuthService);
  const router = inject(Router);

  console.log('🛡️ [CompanyNoAuthGuard] Verificando si NO hay sesión activa');

  if (!companyAuthService.isCompanyAuthenticated()) {
    console.log('✅ [CompanyNoAuthGuard] No hay sesión, puede acceder');
    return true;
  }

  console.log('⚠️ [CompanyNoAuthGuard] Ya hay sesión activa, redirigiendo a dashboard');
  router.navigate(['/company-dashboard']);
  return false;
};
