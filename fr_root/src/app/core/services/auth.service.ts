import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  username: string;
  email: string;
  token?: string;
  roles?: string[];
  rol_activo?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  tipo_usuario: string; // Siempre 'superadmin' en fr_root
}

export interface LoginResponse {
  access_token?: string;
  refresh_token?: string;
  accessToken?: string;
  refreshToken?: string;
  user: {
    id: number;
    email: string;
    nombre: string;
    roles?: string[];
    rol_activo: string;
  };
  message: string;
}

export interface ResendAdminApprovalResponse {
  message: string;
}

export interface AdminRequestInfo {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  fecha_solicitud: string;
  ip: string;
  user_agent: string;
}

export interface AdminWithRequests {
  id: string;
  email: string;
  nombre: string;
  activo: boolean;
  emailVerificado: boolean;
  fechaCreacion: string;
  ultimoLogin: string | null;
  roles: string[];
  solicitudes: {
    total: number;
    pendientes: number;
    aprobadas: number;
    rechazadas: number;
    ultima: {
      id: string;
      token: string;
      estado: 'pendiente' | 'aprobado' | 'rechazado';
      fechaSolicitud: string;
      fechaRespuesta: string | null;
      motivoRechazo: string | null;
    } | null;
  };
}

export interface AdminRequest {
  id: string;
  usuario: {
    id: string;
    email: string;
    nombre: string;
  };
  tokenAprobacion: string;
  mensajeSolicitante: string | null;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  fechaSolicitud: string;
  fechaRespuesta: string | null;
  motivoRechazo: string | null;
  ipSolicitud: string;
  userAgent: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;
  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;

  constructor(private http: HttpClient) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    console.log('👑 [AuthService - Superadmin] Constructor ejecutándose...');
    console.log('🌐 isBrowser:', this.isBrowser);

    // Recuperar usuario y tokens desde localStorage
    const storedUser = this.isBrowser ? localStorage.getItem('currentUser') : null;
    const accessToken = this.isBrowser ? localStorage.getItem('access_token') : null;
    const refreshToken = this.isBrowser ? localStorage.getItem('refresh_token') : null;

    console.log('📦 Constructor - storedUser:', storedUser);
    console.log('📦 Constructor - accessToken:', accessToken ? 'EXISTS' : 'NULL');
    console.log('📦 Constructor - refreshToken:', refreshToken ? 'EXISTS' : 'NULL');

    // Inicializar currentUserSubject con el usuario almacenado
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    this.currentUserSubject = new BehaviorSubject<User | null>(parsedUser);
    this.currentUser = this.currentUserSubject.asObservable();

    console.log('👤 Constructor - Usuario inicializado:', parsedUser);

    // Si hay usuario pero no hay token, limpiar la sesión (sesión expirada)
    if (storedUser && !accessToken && this.isBrowser) {
      console.warn('⚠️ Usuario encontrado pero sin token válido. Limpiando sesión...');
      this.logout();
    } else if (storedUser && accessToken) {
      console.log('✅ Constructor - Sesión restaurada exitosamente');
    } else {
      console.log('ℹ️ Constructor - No hay sesión previa');
    }
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Login para superadministradores (siempre tipo 'superadmin')
   */
  login(
    email: string,
    password: string,
    tipoUsuario: string = 'superadmin'
  ): Observable<LoginResponse> {
    const loginData: LoginRequest = {
      email,
      password,
      tipo_usuario: tipoUsuario,
    };

    const startTime = Date.now();
    console.log('👑 [AuthService] Enviando login request:', { email, tipo_usuario: tipoUsuario });

    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, loginData).pipe(
      tap((response) => {
        const duration = Date.now() - startTime;
        console.log(`✅ [AuthService] Respuesta del backend en ${duration}ms:`, response);

        if (this.isBrowser) {
          // Detectar formato de tokens (camelCase o snake_case)
          const accessToken = response.access_token || response.accessToken;
          const refreshToken = response.refresh_token || response.refreshToken;

          // Verificar que la respuesta tenga los tokens
          if (!accessToken || !refreshToken) {
            console.error('⚠️ ERROR: La respuesta no contiene tokens!', response);
            throw new Error('Respuesta de login inválida: faltan tokens');
          }

          // Guardar tokens
          localStorage.setItem('access_token', accessToken);
          localStorage.setItem('refresh_token', refreshToken);
          console.log('💾 Tokens guardados en localStorage');

          // Guardar información del usuario
          const user: User = {
            id: response.user.id,
            username: response.user.nombre,
            email: response.user.email,
            roles: response.user.roles || ['superadmin'],
            rol_activo: response.user.rol_activo,
          };
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
          console.log('👤 Usuario superadmin guardado:', user);
        }
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        console.error(`❌ [AuthService] Error después de ${duration}ms:`, error);
        throw error;
      })
    );
  }

  /**
   * Cierra la sesión del superadministrador
   */
  logout(): Observable<any> {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();

    console.log('🚪 Iniciando logout...');

    // Si no hay tokens, solo limpiar localmente
    if (!accessToken) {
      console.log('⚠️ No hay tokens, limpiando solo localmente');
      this.clearLocalSession();
      return of({ message: 'Sesión local limpiada' });
    }

    // Llamar al backend para invalidar tokens
    return this.http
      .post<{ message: string }>(
        `${environment.apiUrl}/auth/logout`,
        { refreshToken },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )
      .pipe(
        tap((response) => {
          console.log('✅ Logout exitoso en backend:', response.message);
          this.clearLocalSession();
        }),
        catchError((error) => {
          console.error('❌ Error al cerrar sesión en backend:', error);
          this.clearLocalSession();
          return of({ message: 'Sesión limpiada localmente (error en backend)' });
        })
      );
  }

  /**
   * Limpia la sesión local
   */
  private clearLocalSession(): void {
    if (this.isBrowser) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      console.log('🧹 LocalStorage limpiado');
    }
    this.currentUserSubject.next(null);
    console.log('👤 Usuario deslogueado del servicio');
  }

  /**
   * Obtiene el token de acceso almacenado
   */
  getAccessToken(): string | null {
    return this.isBrowser ? localStorage.getItem('access_token') : null;
  }

  /**
   * Obtiene el refresh token almacenado
   */
  getRefreshToken(): string | null {
    return this.isBrowser ? localStorage.getItem('refresh_token') : null;
  }

  /**
   * Verifica si el usuario tiene una sesión válida
   */
  isAuthenticated(): boolean {
    const user = this.currentUserValue;
    const token = this.getAccessToken();
    return !!(user && token);
  }

  /**
   * Obtiene información completa de la sesión
   */
  getSessionInfo(): {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
  } {
    return {
      user: this.currentUserValue,
      accessToken: this.getAccessToken(),
      refreshToken: this.getRefreshToken(),
      isAuthenticated: this.isAuthenticated(),
    };
  }

  // ==================== MÉTODOS ESPECÍFICOS DE SUPERADMIN ====================

  /**
   * Reenvía solicitud de aprobación de administrador
   * Usado cuando un admin está pendiente de aprobación y necesita recordatorio
   */
  resendAdminApprovalRequest(email: string): Observable<ResendAdminApprovalResponse> {
    console.log('📧 Reenviando solicitud de aprobación para:', email);
    return this.http.post<ResendAdminApprovalResponse>(
      `${environment.apiUrl}/admin/resend-approval-request`,
      { email }
    );
  }

  /**
   * Obtiene información de una solicitud de administrador por token
   */
  getAdminRequest(token: string): Observable<AdminRequestInfo> {
    const accessToken = this.getAccessToken();
    console.log('🔍 [AuthService] Obteniendo info de solicitud con token:', token);

    return this.http.get<AdminRequestInfo>(`${environment.apiUrl}/admin/request/${token}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  /**
   * Aprueba una solicitud de administrador
   */
  approveAdmin(token: string): Observable<{ message: string }> {
    const accessToken = this.getAccessToken();
    console.log('✅ [AuthService] Aprobando solicitud con token:', token);

    return this.http.post<{ message: string }>(
      `${environment.apiUrl}/superadmin/admin-requests/approve/${token}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  }

  /**
   * Rechaza una solicitud de administrador
   */
  rejectAdmin(token: string, motivo: string): Observable<{ message: string }> {
    const accessToken = this.getAccessToken();
    console.log('❌ [AuthService] Rechazando solicitud con token:', token);

    return this.http.post<{ message: string }>(
      `${environment.apiUrl}/superadmin/admin-requests/reject/${token}`,
      { motivo },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  }

  /**
   * Obtiene lista de administradores con sus solicitudes de aprobación
   */
  getAdminsWithRequests(): Observable<AdminWithRequests[]> {
    const accessToken = this.getAccessToken();
    console.log('👥 [AuthService] Obteniendo lista de admins con sus solicitudes');

    return this.http.get<AdminWithRequests[]>(
      `${environment.apiUrl}/superadmin/admins-with-requests`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  }

  /**
   * Obtiene todas las solicitudes de administrador (historial completo)
   */
  getAllAdminRequests(): Observable<AdminRequest[]> {
    const accessToken = this.getAccessToken();
    console.log('📋 [AuthService] Obteniendo historial completo de solicitudes');

    return this.http.get<AdminRequest[]>(`${environment.apiUrl}/superadmin/admin-requests/all`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }
}
