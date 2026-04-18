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
  tipo_usuario: string; // 'usuario', 'admin', 'empresa'
}

export interface LoginResponse {
  access_token?: string; // Backend puede enviar con guión bajo
  refresh_token?: string; // Backend puede enviar con guión bajo
  accessToken?: string; // O con camelCase
  refreshToken?: string; // O con camelCase
  user: {
    id: number;
    email: string;
    nombre: string;
    roles?: string[];
    rol_activo: string;
  };
  message: string;
}

// Interfaces para registro de usuarios
export interface RegisterUserRequest {
  nombre: string;
  email: string;
  password: string;
  telefono?: string;
}

export interface RegisterResponse {
  message: string;
  userId?: string;
  email: string;
  requiresVerification?: boolean;
  requiresLogin?: boolean;
  accountType?: string;
  codeResent?: boolean;
  reenviosRealizados?: number;
  reenviosRestantes?: number;
  blocked?: boolean;
  blockedUntil?: string;
  hoursRemaining?: number;
  proveedor?: string;
  canUpgrade?: boolean;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface VerifyEmailResponse {
  message: string;
  emailVerificado: boolean;
}

export interface ResendCodeRequest {
  email: string;
}

export interface ResendCodeResponse {
  message: string;
  reenviosRealizados: number;
  reenviosRestantes: number;
  codigoEnviado: boolean;
  warning?: string;
}

// Interfaces para registro de administradores
export interface RegisterAdminRequest {
  nombre: string;
  email: string;
  password: string;
  telefono?: string;
  fotoUrl?: string;
  mensaje?: string;
}

export interface RegisterAdminResponse {
  message: string;
  solicitudId: string;
  email: string;
  estado: string;
  fechaSolicitud: Date;
  diasExpiracion: number;
}

export interface VerifyAdminEmailRequest {
  email: string;
  code: string;
}

export interface VerifyAdminEmailResponse {
  message: string;
  verified: boolean;
}

// Interfaces para aprobación de administradores por superadmin
export interface AdminRequestInfo {
  id: string;
  estado: string;
  fechaSolicitud: Date;
  mensajeSolicitante: string | null;
  usuario: {
    nombre: string;
    email: string;
    telefono: string | null;
    fotoUrl: string | null;
  };
}

export interface ApproveAdminRequest {
  token: string;
}

export interface ApproveAdminResponse {
  message: string;
}

export interface RejectAdminRequest {
  token: string;
  motivoRechazo?: string;
}

export interface RejectAdminResponse {
  message: string;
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
    console.log('🔧 AuthService constructor ejecutándose...');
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
   * Login con tipo de usuario específico
   * @param email Email del usuario
   * @param password Contraseña
   * @param tipoUsuario Tipo de usuario: 'usuario', 'admin', 'empresa'
   */
  login(email: string, password: string, tipoUsuario: string): Observable<LoginResponse> {
    const loginData: LoginRequest = {
      email,
      password,
      tipo_usuario: tipoUsuario,
    };

    console.log('🔐 Enviando login request:', { email, tipo_usuario: tipoUsuario });

    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, loginData).pipe(
      tap((response) => {
        console.log('✅ Respuesta del backend:', response);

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
          console.log('🔑 Access token:', accessToken.substring(0, 50) + '...');
          console.log('🔄 Refresh token:', refreshToken.substring(0, 50) + '...');

          // Guardar información del usuario
          const user: User = {
            id: response.user.id,
            username: response.user.nombre,
            email: response.user.email,
            roles: response.user.roles || ['usuario'],
            rol_activo: response.user.rol_activo,
          };
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
          console.log('👤 Usuario guardado:', user);

          // Verificar que se guardó correctamente
          const storedAccessToken = localStorage.getItem('access_token');
          const storedRefreshToken = localStorage.getItem('refresh_token');
          console.log(
            '✅ Verificación - Access token almacenado:',
            storedAccessToken ? 'SÍ' : 'NO'
          );
          console.log(
            '✅ Verificación - Refresh token almacenado:',
            storedRefreshToken ? 'SÍ' : 'NO'
          );
        }
      })
    );
  }

  /**
   * Cierra la sesión del usuario
   * Invalida los tokens en el backend y limpia el almacenamiento local
   */
  logout(): Observable<any> {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();

    console.log('🚪 Iniciando logout...');
    console.log('🔑 Access token:', accessToken ? 'EXISTS' : 'NULL');
    console.log('🔑 Refresh token:', refreshToken ? 'EXISTS' : 'NULL');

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
        { refreshToken }, // Enviar refresh token en el body
        {
          headers: {
            Authorization: `Bearer ${accessToken}`, // Access token en header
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
          // Limpiar localmente incluso si el backend falla
          this.clearLocalSession();
          return of({ message: 'Sesión limpiada localmente (error en backend)' });
        })
      );
  }

  /**
   * Limpia la sesión local (localStorage y BehaviorSubject)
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

  // ==================== MÉTODOS DE REGISTRO ====================

  /**
   * Registra un nuevo usuario en el sistema
   * Maneja múltiples casos: nuevo usuario, cuenta existente, bloqueada, etc.
   */
  registerUser(data: RegisterUserRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${environment.apiUrl}/users/register`, data);
  }

  /**
   * Verifica el email del usuario con el código de 6 dígitos
   */
  verifyEmail(data: VerifyEmailRequest): Observable<VerifyEmailResponse> {
    return this.http.post<VerifyEmailResponse>(`${environment.apiUrl}/users/verify-email`, data);
  }

  /**
   * Reenvía el código de verificación al email del usuario
   */
  resendVerificationCode(data: ResendCodeRequest): Observable<ResendCodeResponse> {
    return this.http.post<ResendCodeResponse>(
      `${environment.apiUrl}/users/resend-verification`,
      data
    );
  }

  // ==================== MÉTODOS DE REGISTRO DE ADMINISTRADORES ====================

  /**
   * Registra una solicitud de administrador
   * - Crea usuario inactivo
   * - Envía código de verificación al email
   */
  registerAdmin(data: RegisterAdminRequest): Observable<RegisterAdminResponse> {
    return this.http.post<RegisterAdminResponse>(`${environment.apiUrl}/admin/register`, data);
  }

  /**
   * Verifica el email del administrador con el código de 6 dígitos
   * Después de verificar, envía notificaciones a superadmins
   */
  verifyAdminEmail(data: VerifyAdminEmailRequest): Observable<VerifyAdminEmailResponse> {
    return this.http.post<VerifyAdminEmailResponse>(
      `${environment.apiUrl}/admin/verify-email`,
      data
    );
  }

  // ==================== MÉTODOS DE APROBACIÓN DE ADMINISTRADORES (SUPERADMIN) ====================

  /**
   * Obtiene información de una solicitud de admin por token
   * Requiere autenticación de superadmin
   */
  getAdminRequest(token: string): Observable<AdminRequestInfo> {
    return this.http.get<AdminRequestInfo>(`${environment.apiUrl}/admin/request/${token}`);
  }

  /**
   * Aprueba una solicitud de administrador
   * Requiere autenticación de superadmin
   */
  approveAdmin(token: string): Observable<ApproveAdminResponse> {
    return this.http.post<ApproveAdminResponse>(`${environment.apiUrl}/admin/approve`, { token });
  }

  /**
   * Rechaza una solicitud de administrador
   * Requiere autenticación de superadmin
   */
  rejectAdmin(token: string, motivoRechazo?: string): Observable<RejectAdminResponse> {
    return this.http.post<RejectAdminResponse>(`${environment.apiUrl}/admin/reject`, {
      token,
      motivoRechazo,
    });
  }

  /**
   * Reenviar solicitud de aprobación a superadmins
   * Endpoint público para que el admin solicitante pueda recordar su solicitud
   */
  resendAdminApprovalRequest(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${environment.apiUrl}/admin/resend-approval-request`,
      {
        email,
      }
    );
  }
}
