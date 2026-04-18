import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Servicio centralizado para manejar el estado de la sesión del usuario.
 * Emite eventos cuando la sesión expira para que los componentes puedan reaccionar.
 */
@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private sessionExpiredSubject = new BehaviorSubject<boolean>(false);

  /**
   * Observable que emite cuando la sesión expira.
   * Los componentes pueden suscribirse para mostrar UI de sesión expirada.
   */
  public sessionExpired$: Observable<boolean> = this.sessionExpiredSubject.asObservable();

  /**
   * Indica si la sesión ha expirado actualmente.
   */
  get isSessionExpired(): boolean {
    return this.sessionExpiredSubject.value;
  }

  /**
   * Marca la sesión como expirada.
   * Llamar cuando se recibe un error 401 del backend.
   */
  setSessionExpired(): void {
    console.log('⏰ SessionService: Sesión marcada como expirada');
    this.sessionExpiredSubject.next(true);
  }

  /**
   * Limpia el estado de sesión expirada.
   * Llamar después de que el usuario navegue al login o inicie nueva sesión.
   */
  clearSessionExpired(): void {
    console.log('✅ SessionService: Estado de sesión limpiado');
    this.sessionExpiredSubject.next(false);
  }
}
