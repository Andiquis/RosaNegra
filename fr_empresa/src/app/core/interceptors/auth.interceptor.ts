import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private sessionService: SessionService
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // NO interceptar rutas de company-auth - las maneja CompanyAuthInterceptor
    if (request.url.includes('/company-auth')) {
      console.log('ℹ️ [AuthInterceptor] Ruta /company-auth, delegando a CompanyAuthInterceptor');
      return next.handle(request);
    }

    // Obtener el access token desde el servicio
    const accessToken = this.authService.getAccessToken();

    console.log('🔐 [AuthInterceptor] Interceptando petición:', request.url);
    console.log('🔐 [AuthInterceptor] Token:', accessToken ? 'EXISTS' : 'NULL');

    // Si existe el token y no es una petición de login/registro, agregarlo
    if (accessToken && !this.isAuthEndpoint(request.url)) {
      console.log('✅ [AuthInterceptor] Agregando Authorization header');
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } else if (!accessToken) {
      console.log('⚠️ [AuthInterceptor] No hay token disponible');
    } else {
      console.log('ℹ️ [AuthInterceptor] Endpoint de autenticación, no se agrega token');
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Si el error es 401 y no es la ruta de refresh/login, intentar refrescar el token
        if (error.status === 401 && !this.isAuthEndpoint(request.url)) {
          console.log('🔄 [AuthInterceptor] Token expirado, intentando refrescar...');

          return this.authService.refreshAccessToken().pipe(
            switchMap(() => {
              // Reintentar la petición original con el nuevo token
              const newToken = this.authService.getAccessToken();
              const retryReq = request.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`,
                },
              });
              console.log('✅ [AuthInterceptor] Token refrescado, reintentando petición');
              return next.handle(retryReq);
            }),
            catchError((refreshError) => {
              console.error('❌ [AuthInterceptor] Error refrescando token:', refreshError);
              // Si falla el refresh, mostrar overlay de sesión expirada
              this.sessionService.setSessionExpired();
              return throwError(() => refreshError);
            })
          );
        }

        return throwError(() => error);
      })
    );
  }

  /**
   * Verifica si es un endpoint de autenticación que no necesita token
   */
  private isAuthEndpoint(url: string): boolean {
    const authEndpoints = [
      '/auth/login',
      '/auth/refresh',
      '/users/register',
      '/users/verify-email',
      '/users/resend-verification',
    ];
    return authEndpoints.some((endpoint) => url.includes(endpoint));
  }
}

