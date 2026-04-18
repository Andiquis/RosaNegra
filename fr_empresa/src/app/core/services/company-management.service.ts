import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export enum EstadoEmpresa {
  PENDIENTE = 'pendiente',
  APROBADA = 'aprobada',
  ACTIVA = 'activa',
  RECHAZADA = 'rechazada',
  INACTIVA = 'inactiva',
  SUSPENDIDA = 'suspendida',
  BLOQUEADA = 'bloqueada',
}

export enum EstadoSucursal {
  ACTIVA = 'activa',
  INACTIVA = 'inactiva',
  BLOQUEADA = 'bloqueada',
}

export interface Empresa {
  id_empresa: number;
  codigo_de_empresa: string;
  nombre_empresa: string;
  ruc_empresa?: string;
  razon_social?: string;
  telefono_empresa?: string;
  email_empresa?: string;
  direccion_empresa?: string;
  rubro_empresa?: string;
  estado_empresa: EstadoEmpresa;
  fecha_registro: string;
  fecha_aprobacion?: string;
  logo_url?: string;
  sitio_web?: string;
  sucursales?: Sucursal[];
}

export interface Sucursal {
  id_sucursal: number;
  id_empresa: number;
  codigo_sucursal: string;
  nombre_sucursal: string;
  direccion_sucursal?: string;
  telefono_sucursal?: string;
  email_sucursal?: string;
  ciudad_sucursal?: string;
  departamento_sucursal?: string;
  pais_sucursal: string;
  latitud?: number;
  longitud?: number;
  estado_sucursal: EstadoSucursal;
  es_matriz: boolean;
  fecha_creacion: string;
  empresa?: Empresa;
}

export interface CreateEmpresaDto {
  nombre_empresa: string;
  ruc_empresa?: string;
  razon_social?: string;
  telefono_empresa?: string;
  email_empresa?: string;
  direccion_empresa?: string;
  rubro_empresa?: string;
  logo_url?: string;
  sitio_web?: string;
}

export interface CreateSucursalDto {
  id_empresa: number;
  codigo_sucursal?: string;
  nombre_sucursal: string;
  password_sucursal: string;
  direccion_sucursal?: string;
  telefono_sucursal?: string;
  email_sucursal?: string;
  ciudad_sucursal?: string;
  departamento_sucursal?: string;
  pais_sucursal?: string;
  latitud?: number;
  longitud?: number;
  es_matriz?: boolean;
}

export interface Usuario {
  id: string;
  nombre: string;
  dni: string;
  email: string;
  telefono: string;
  codigoInvitacion: string;
  fechaCreacion: string;
  activo: boolean;
}

export interface Estadisticas {
  empresas: {
    total: number;
    pendientes: number;
    aprobadas: number;
    rechazadas: number;
  };
  sucursales: {
    total: number;
    activas: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class CompanyManagementService {
  private apiUrl = `${environment.apiUrl}/admin/company-management`;

  constructor(private http: HttpClient) {}

  // ==========================================
  // EMPRESAS
  // ==========================================

  getAllEmpresas(estado?: EstadoEmpresa): Observable<Empresa[]> {
    let params = new HttpParams();
    if (estado) {
      params = params.set('estado', estado);
    }
    return this.http.get<Empresa[]>(`${this.apiUrl}/empresas`, { params });
  }

  getEmpresaById(id: number): Observable<Empresa> {
    return this.http.get<Empresa>(`${this.apiUrl}/empresas/${id}`);
  }

  createEmpresa(data: CreateEmpresaDto): Observable<Empresa> {
    return this.http.post<Empresa>(`${this.apiUrl}/empresas`, data);
  }

  updateEmpresa(id: number, data: Partial<CreateEmpresaDto>): Observable<Empresa> {
    return this.http.patch<Empresa>(`${this.apiUrl}/empresas/${id}`, data);
  }

  aprobarEmpresa(id: number): Observable<Empresa> {
    return this.http.patch<Empresa>(`${this.apiUrl}/empresas/${id}/aprobar`, {});
  }

  rechazarEmpresa(id: number): Observable<Empresa> {
    return this.http.patch<Empresa>(`${this.apiUrl}/empresas/${id}/rechazar`, {});
  }

  deleteEmpresa(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/empresas/${id}`);
  }

  // ==========================================
  // SUCURSALES
  // ==========================================

  getAllSucursales(id_empresa?: number): Observable<Sucursal[]> {
    let params = new HttpParams();
    if (id_empresa) {
      params = params.set('id_empresa', id_empresa.toString());
    }
    return this.http.get<Sucursal[]>(`${this.apiUrl}/sucursales`, { params });
  }

  getSucursalById(id: number): Observable<Sucursal> {
    return this.http.get<Sucursal>(`${this.apiUrl}/sucursales/${id}`);
  }

  getSucursalesByEmpresa(id_empresa: number): Observable<Sucursal[]> {
    return this.http.get<Sucursal[]>(`${this.apiUrl}/empresas/${id_empresa}/sucursales`);
  }

  createSucursal(data: CreateSucursalDto): Observable<Sucursal> {
    return this.http.post<Sucursal>(`${this.apiUrl}/sucursales`, data);
  }

  updateSucursal(id: number, data: Partial<CreateSucursalDto>): Observable<Sucursal> {
    return this.http.patch<Sucursal>(`${this.apiUrl}/sucursales/${id}`, data);
  }

  deleteSucursal(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/sucursales/${id}`);
  }

  resetSucursalPassword(id: number, password?: string): Observable<{
    message: string;
    nueva_password: string;
    sucursal: string;
    codigo: string;
  }> {
    return this.http.patch<{
      message: string;
      nueva_password: string;
      sucursal: string;
      codigo: string;
    }>(`${this.apiUrl}/sucursales/${id}/reset-password`, { password });
  }

  // ==========================================
  // ESTADÍSTICAS
  // ==========================================

  getEstadisticas(): Observable<Estadisticas> {
    return this.http.get<Estadisticas>(`${this.apiUrl}/estadisticas`);
  }

  // ==========================================
  // USUARIOS
  // ==========================================

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/usuarios`);
  }
}
