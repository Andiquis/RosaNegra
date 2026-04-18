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
  tipo_usuario: string; // Siempre 'usuario' en fr_user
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
   * Login para usuarios (siempre tipo 'usuario')
   */
  login(
    email: string,
    password: string,
    tipoUsuario: string = 'usuario'
  ): Observable<LoginResponse> {
    const loginData: LoginRequest = {
      email,
      password,
      tipo_usuario: tipoUsuario,
    };

    const startTime = Date.now();
    console.log('🔐 [AuthService] Enviando login request:', { email, tipo_usuario: tipoUsuario });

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
            roles: response.user.roles || ['usuario'],
            rol_activo: response.user.rol_activo,
          };
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
          console.log('👤 Usuario guardado:', user);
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
   * Cierra la sesión del usuario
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

  // ==================== MÉTODOS DE REGISTRO ====================

  /**
   * Registra un nuevo usuario en el sistema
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
}
