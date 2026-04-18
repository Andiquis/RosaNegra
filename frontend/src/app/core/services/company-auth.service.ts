import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

/**
 * Interface para la respuesta de login de empresa
 */
export interface CompanyLoginResponse {
  companyAccessToken: string;
  companyRefreshToken: string;
  company: {
    id: number;
    codigoSucursal: string;
    nombreSucursal: string;
    emailSucursal: string;
    estadoSucursal: string;
    esMatriz: boolean;
    idEmpresa: number;
  };
  message: string;
}

/**
 * Interface para el request de login de empresa
 */
export interface CompanyLoginRequest {
  codigoSucursal: string;
  password: string;
}

/**
 * Interface para el perfil de empresa
 */
export interface CompanyProfile {
  id: number;
  codigoSucursal: string;
  nombreSucursal: string;
  emailSucursal: string;
  estadoSucursal: string;
  esMatriz: boolean;
  idEmpresa: number;
  direccion?: string;
  telefono?: string;
  latitud?: number;
  longitud?: number;
}

/**
 * Interface para refresh token
 */
export interface CompanyRefreshTokenRequest {
  companyRefreshToken: string;
}

export interface CompanyRefreshTokenResponse {
  companyAccessToken: string;
  message: string;
}

/**
 * Servicio de autenticación específico para empresas/sucursales
 * Maneja el login, logout, refresh token y gestión de sesión de empresas
 * Completamente separado del sistema de autenticación de usuarios
 */
@Injectable({
  providedIn: 'root',
})
export class CompanyAuthService {
  private platformId = inject(PLATFORM_ID);
  private apiUrl = `${environment.apiUrl}/company-auth`;

  // BehaviorSubject para el estado de autenticación de la empresa
  private currentCompanySubject: BehaviorSubject<CompanyProfile | null>;
  public currentCompany$: Observable<CompanyProfile | null>;

  // Keys específicas para localStorage de empresas
  private readonly COMPANY_ACCESS_TOKEN_KEY = 'companyAccessToken';
  private readonly COMPANY_REFRESH_TOKEN_KEY = 'companyRefreshToken';
  private readonly COMPANY_PROFILE_KEY = 'companyProfile';

  constructor(private http: HttpClient, private router: Router) {
    // Inicializar el BehaviorSubject con datos del localStorage si existen
    const storedCompany = this.getStoredCompanyProfile();
    this.currentCompanySubject = new BehaviorSubject<CompanyProfile | null>(storedCompany);
    this.currentCompany$ = this.currentCompanySubject.asObservable();

    console.log('🏢 [CompanyAuthService] Inicializado', {
      hasStoredCompany: !!storedCompany,
      company: storedCompany?.nombreSucursal,
    });
  }

  /**
   * Obtener el perfil de la empresa actual
   */
  public get currentCompanyValue(): CompanyProfile | null {
    return this.currentCompanySubject.value;
  }

  /**
   * Verificar si hay una empresa autenticada
   */
  public isCompanyAuthenticated(): boolean {
    const hasToken = !!this.getCompanyAccessToken();
    const hasProfile = !!this.currentCompanyValue;
    return hasToken && hasProfile;
  }

  /**
   * Login de empresa
   */
  login(codigoSucursal: string, password: string): Observable<CompanyLoginResponse> {
    console.log('🔐 [CompanyAuthService] Intentando login:', { codigoSucursal });

    const loginRequest: CompanyLoginRequest = {
      codigoSucursal,
      password,
    };

    return this.http.post<CompanyLoginResponse>(`${this.apiUrl}/login`, loginRequest).pipe(
      tap((response) => {
        console.log('✅ [CompanyAuthService] Login exitoso:', response.company.nombreSucursal);

        // Guardar tokens y perfil
        this.setCompanyAccessToken(response.companyAccessToken);
        this.setCompanyRefreshToken(response.companyRefreshToken);
        this.setCompanyProfile(response.company);

        // Actualizar BehaviorSubject
        this.currentCompanySubject.next(response.company);
      }),
      catchError((error) => {
        console.error('❌ [CompanyAuthService] Error en login:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout de empresa
   */
  logout(): Observable<any> {
    console.log('🚪 [CompanyAuthService] Cerrando sesión de empresa');

    const token = this.getCompanyAccessToken();
    if (!token) {
      this.clearCompanySession();
      this.router.navigate(['/prelogin']);
      return new Observable((observer) => {
        observer.next({});
        observer.complete();
      });
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.post(`${this.apiUrl}/logout`, {}, { headers }).pipe(
      tap(() => {
        console.log('✅ [CompanyAuthService] Logout exitoso');
        this.clearCompanySession();
        this.router.navigate(['/prelogin']);
      }),
      catchError((error) => {
        console.error('❌ [CompanyAuthService] Error en logout:', error);
        // Limpiar sesión incluso si hay error
        this.clearCompanySession();
        this.router.navigate(['/prelogin']);
        return throwError(() => error);
      })
    );
  }

  /**
   * Obtener perfil de empresa
   */
  getCompanyProfile(): Observable<CompanyProfile> {
    console.log('👤 [CompanyAuthService] Obteniendo perfil de empresa');

    const token = this.getCompanyAccessToken();
    if (!token) {
      return throwError(() => new Error('No hay token de empresa'));
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http
      .get<{ message: string; company: CompanyProfile }>(`${this.apiUrl}/profile`, { headers })
      .pipe(
        map((response) => response.company),
        tap((profile) => {
          console.log('✅ [CompanyAuthService] Perfil obtenido:', profile?.nombreSucursal);
          this.setCompanyProfile(profile);
          this.currentCompanySubject.next(profile);
        }),
        catchError((error) => {
          console.error('❌ [CompanyAuthService] Error obteniendo perfil:', error);
          if (error.status === 401) {
            this.clearCompanySession();
          }
          return throwError(() => error);
        })
      );
  }

  /**
   * Refrescar access token
   */
  refreshCompanyToken(): Observable<CompanyRefreshTokenResponse> {
    console.log('🔄 [CompanyAuthService] Refrescando token de empresa');

    const refreshToken = this.getCompanyRefreshToken();
    if (!refreshToken) {
      console.error('❌ [CompanyAuthService] No hay refresh token');
      this.clearCompanySession();
      return throwError(() => new Error('No hay refresh token'));
    }

    const request: CompanyRefreshTokenRequest = {
      companyRefreshToken: refreshToken,
    };

    return this.http.post<CompanyRefreshTokenResponse>(`${this.apiUrl}/refresh`, request).pipe(
      tap((response) => {
        console.log('✅ [CompanyAuthService] Token refrescado');
        this.setCompanyAccessToken(response.companyAccessToken);
      }),
      catchError((error) => {
        console.error('❌ [CompanyAuthService] Error refrescando token:', error);
        this.clearCompanySession();
        return throwError(() => error);
      })
    );
  }

  // ============================================================
  // MÉTODOS DE GESTIÓN DE TOKENS Y PERFIL EN LOCALSTORAGE
  // ============================================================

  /**
   * Obtener access token de empresa del localStorage
   */
  getCompanyAccessToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem(this.COMPANY_ACCESS_TOKEN_KEY);
  }

  /**
   * Guardar access token de empresa en localStorage
   */
  private setCompanyAccessToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.COMPANY_ACCESS_TOKEN_KEY, token);
    }
  }

  /**
   * Obtener refresh token de empresa del localStorage
   */
  private getCompanyRefreshToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem(this.COMPANY_REFRESH_TOKEN_KEY);
  }

  /**
   * Guardar refresh token de empresa en localStorage
   */
  private setCompanyRefreshToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.COMPANY_REFRESH_TOKEN_KEY, token);
    }
  }

  /**
   * Obtener perfil de empresa del localStorage
   */
  private getStoredCompanyProfile(): CompanyProfile | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const profileJson = localStorage.getItem(this.COMPANY_PROFILE_KEY);
    return profileJson ? JSON.parse(profileJson) : null;
  }

  /**
   * Guardar perfil de empresa en localStorage
   */
  private setCompanyProfile(profile: CompanyProfile): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.COMPANY_PROFILE_KEY, JSON.stringify(profile));
    }
  }

  /**
   * Limpiar toda la sesión de empresa
   */
  private clearCompanySession(): void {
    console.log('🧹 [CompanyAuthService] Limpiando sesión de empresa');

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.COMPANY_ACCESS_TOKEN_KEY);
      localStorage.removeItem(this.COMPANY_REFRESH_TOKEN_KEY);
      localStorage.removeItem(this.COMPANY_PROFILE_KEY);
    }

    this.currentCompanySubject.next(null);
  }

  /**
   * Verificar si el token está expirado
   */
  isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000; // Convertir a milisegundos
      return Date.now() >= exp;
    } catch (error) {
      console.error('Error verificando expiración del token:', error);
      return true;
    }
  }
}
