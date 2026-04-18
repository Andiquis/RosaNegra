import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private sessionService: SessionService
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // NO manejar 401 para rutas de company-auth - las maneja CompanyAuthInterceptor
        if (error.status === 401 && !request.url.includes('/company-auth')) {
          // Solo para rutas de admin/usuario, no company
          console.warn('🔐 [ErrorInterceptor] Error 401 detectado - Sesión expirada');
          this.sessionService.setSessionExpired();
          // Limpiar datos de sesión localmente sin redirigir
          this.authService.logout().subscribe();
        }

        const errorMessage = error.error?.message || error.statusText;
        console.error('HTTP Error:', errorMessage);

        return throwError(() => error);
      })
    );
  }
}

