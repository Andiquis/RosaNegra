import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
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

    return next.handle(request);
  }

  /**
   * Verifica si es un endpoint de autenticación que no necesita token
   */
  private isAuthEndpoint(url: string): boolean {
    const authEndpoints = [
      '/auth/login',
      '/users/register',
      '/users/verify-email',
      '/users/resend-verification',
    ];
    return authEndpoints.some((endpoint) => url.includes(endpoint));
  }
}
