import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  SolicitudSucursal,
  SolicitudUsuario,
  SolicitudDetalle,
  CrearSolicitudDto,
  EstadoSolicitud,
} from '../models/solicitud.model';

@Injectable({
  providedIn: 'root',
})
export class SolicitudSucursalService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/solicitudes-sucursal`;

  /**
   * Crear una nueva solicitud de unión a sucursal
   */
  crearSolicitud(dto: CrearSolicitudDto): Observable<SolicitudSucursal> {
    return this.http.post<SolicitudSucursal>(this.apiUrl, dto);
  }

  /**
   * Obtener mis solicitudes (usuario autenticado)
   */
  obtenerMisSolicitudes(): Observable<SolicitudUsuario[]> {
    return this.http.get<SolicitudUsuario[]>(`${this.apiUrl}/mis-solicitudes`);
  }

  /**
   * Cancelar mi solicitud
   */
  cancelarSolicitud(id_solicitud: number): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/${id_solicitud}/cancelar`,
      {}
    );
  }

  /**
   * Obtener detalle de una solicitud
   */
  obtenerDetalleSolicitud(id_solicitud: number): Observable<SolicitudDetalle> {
    return this.http.get<SolicitudDetalle>(`${this.apiUrl}/${id_solicitud}`);
  }

  /**
   * Obtener solicitudes de una sucursal (Admin)
   */
  obtenerSolicitudesSucursal(
    id_sucursal: number,
    estado?: EstadoSolicitud
  ): Observable<SolicitudDetalle[]> {
    let params = new HttpParams();
    if (estado) {
      params = params.set('estado', estado);
    }
    return this.http.get<SolicitudDetalle[]>(`${this.apiUrl}/sucursal/${id_sucursal}`, {
      params,
    });
  }

  /**
   * Obtener solicitudes de una empresa (Admin)
   */
  obtenerSolicitudesEmpresa(
    id_empresa: number,
    estado?: EstadoSolicitud
  ): Observable<SolicitudDetalle[]> {
    let params = new HttpParams();
    if (estado) {
      params = params.set('estado', estado);
    }
    return this.http.get<SolicitudDetalle[]>(`${this.apiUrl}/empresa/${id_empresa}`, {
      params,
    });
  }

  /**
   * Obtener todas las solicitudes (Admin)
   */
  obtenerTodasSolicitudes(estado?: EstadoSolicitud): Observable<SolicitudUsuario[]> {
    let params = new HttpParams();
    if (estado) {
      params = params.set('estado', estado);
    }
    return this.http.get<SolicitudUsuario[]>(`${this.apiUrl}/admin/todas`, { params });
  }

  /**
   * Aprobar solicitud (Admin)
   */
  aprobarSolicitud(
    id_solicitud: number,
    datos: { cargo: string; salario: number; id_rol: number }
  ): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/${id_solicitud}/aprobar`,
      datos
    );
  }

  /**
   * Rechazar solicitud (Admin)
   */
  rechazarSolicitud(
    id_solicitud: number,
    datos: { motivo: string }
  ): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/${id_solicitud}/rechazar`,
      datos
    );
  }
}
