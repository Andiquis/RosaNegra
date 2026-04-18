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
import { CompanyAuthService } from '../services/company-auth.service';

/**
 * Interceptor para agregar el token de empresa a las peticiones HTTP
 * Solo se aplica a peticiones que van a endpoints de /company-auth o /company
 */
@Injectable()
export class CompanyAuthInterceptor implements HttpInterceptor {
  constructor(private companyAuthService: CompanyAuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Solo interceptar si la URL contiene /company-auth
    if (!request.url.includes('/company-auth')) {
      return next.handle(request);
    }

    // Obtener el access token desde el servicio
    const accessToken = this.companyAuthService.getCompanyAccessToken();

    console.log('🏢 [CompanyAuthInterceptor] Interceptando petición:', request.url);
    console.log('🏢 [CompanyAuthInterceptor] Token:', accessToken ? 'EXISTS' : 'NULL');

    // No agregar token a las rutas de login y refresh
    if (this.isPublicCompanyEndpoint(request.url)) {
      console.log('ℹ️ [CompanyAuthInterceptor] Endpoint público, no se agrega token');
      return next.handle(request);
    }

    // Si existe el token, agregarlo
    if (accessToken) {
      console.log('✅ [CompanyAuthInterceptor] Agregando Authorization header');
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } else {
      console.log('⚠️ [CompanyAuthInterceptor] No hay token disponible');
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Si el error es 401 y no es la ruta de refresh, intentar refrescar el token
        if (error.status === 401 && !request.url.includes('/refresh')) {
          console.log('🔄 [CompanyAuthInterceptor] Token expirado, intentando refrescar...');

          return this.companyAuthService.refreshCompanyToken().pipe(
            switchMap(() => {
              // Reintentar la petición original con el nuevo token
              const newToken = this.companyAuthService.getCompanyAccessToken();
              const retryReq = request.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`,
                },
              });
              console.log('✅ [CompanyAuthInterceptor] Token refrescado, reintentando petición');
              return next.handle(retryReq);
            }),
            catchError((refreshError) => {
              console.error('❌ [CompanyAuthInterceptor] Error refrescando token:', refreshError);
              return throwError(() => refreshError);
            })
          );
        }

        return throwError(() => error);
      })
    );
  }

  /**
   * Verifica si es un endpoint público de empresa que no necesita token
   */
  private isPublicCompanyEndpoint(url: string): boolean {
    const publicEndpoints = ['/company-auth/login', '/company-auth/refresh'];
    return publicEndpoints.some((endpoint) => url.includes(endpoint));
  }
}
