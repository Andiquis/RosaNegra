import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

// Interfaces
export interface UsuarioDisponible {
  id: number;
  nombre: string;
  email: string;
  dni: string | null;
  telefono: string | null;
  codigoInvitacion: string;
  fechaCreacion: Date;
  activo: boolean;
  nombre_empresa: string;
  id_empresa: number;
}

export interface Empleado {
  id_personal: number;
  id_usuario: number;
  id_empresa: number;
  codigo_empleado: string;
  cargo: string;
  departamento: string | null;
  salario: number | null;
  moneda: string;
  turno: string;
  tipo_contrato: string;
  estado_personal: 'activo' | 'inactivo' | 'licencia' | 'suspendido';
  fecha_contratacion: Date;
  fecha_creacion: Date;
  nombre_user: string;
  email_user: string;
  dni_user: string | null;
  telefono_user: string | null;
  foto_url_user: string | null;
  nombre_empresa: string;
  sucursales_asignadas: string | null;
}

export interface EmpleadoDetalle extends Empleado {
  direccion_user: string | null;
  sucursales: SucursalAsignada[];
}

export interface SucursalAsignada {
  id_sucursal: number;
  es_responsable: boolean;
  estado_asignacion: 'activo' | 'inactivo';
  fecha_asignacion: Date;
  nombre_sucursal: string;
  direccion_sucursal: string | null;
  ciudad_sucursal: string | null;
}

export interface SucursalDisponible {
  id_sucursal: number;
  codigo_sucursal: string;
  nombre_sucursal: string;
  ciudad_sucursal: string | null;
  nombre_empresa: string;
}

// DTO para asignación de sucursal
export interface SucursalAsignacionInput {
  id_sucursal: number;
  es_responsable?: boolean;
}

export interface CreateEmpleadoDto {
  id_usuario: number;
  // Información laboral
  cargo: string;
  departamento?: string;
  tipo_contrato: string;
  fecha_contratacion: Date | string;
  // Remuneración
  salario?: number;
  moneda?: string;
  comision_porcentaje?: number;
  // Horario
  turno?: string;
  dias_laborales?: string;
  hora_entrada_programada?: string;
  hora_salida_programada?: string;
  minutos_tolerancia?: number;
  horario_general?: string;
  // Sucursales (múltiples)
  sucursales?: SucursalAsignacionInput[];
}

export interface UpdateEmpleadoDto {
  cargo?: string;
  departamento?: string;
  salario?: number;
  moneda?: string;
  turno?: string;
  tipo_contrato?: string;
  estado_personal?: string;
}

export interface AsignarSucursalDto {
  id_sucursal: number;
  es_responsable?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class EmployeeManagementService {
  private apiUrl = `${environment.apiUrl}/admin/employees`;

  constructor(private http: HttpClient) {}

  /**
   * Obtener usuarios disponibles para convertir a empleados
   */
  getUsuariosDisponibles(): Observable<UsuarioDisponible[]> {
    return this.http.get<UsuarioDisponible[]>(`${this.apiUrl}/available-users`);
  }

  /**
   * Obtener sucursales disponibles para asignar
   */
  getSucursalesDisponibles(): Observable<SucursalDisponible[]> {
    return this.http.get<SucursalDisponible[]>(`${this.apiUrl}/branches`);
  }

  /**
   * Obtener todos los empleados
   */
  getEmpleados(): Observable<Empleado[]> {
    return this.http.get<Empleado[]>(this.apiUrl);
  }

  /**
   * Obtener detalle de un empleado
   */
  getEmpleadoDetalle(id: number): Observable<EmpleadoDetalle> {
    return this.http.get<EmpleadoDetalle>(`${this.apiUrl}/${id}`);
  }

  /**
   * Convertir usuario a empleado
   */
  crearEmpleado(dto: CreateEmpleadoDto): Observable<any> {
    return this.http.post(this.apiUrl, dto);
  }

  /**
   * Actualizar empleado
   */
  actualizarEmpleado(id: number, dto: UpdateEmpleadoDto): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, dto);
  }

  /**
   * Desactivar empleado
   */
  desactivarEmpleado(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /**
   * Asignar empleado a sucursal
   */
  asignarASucursal(idPersonal: number, dto: AsignarSucursalDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/${idPersonal}/assign-branch`, dto);
  }

  /**
   * Desasignar empleado de sucursal
   */
  desasignarDeSucursal(idPersonal: number, idSucursal: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${idPersonal}/unassign-branch/${idSucursal}`);
  }
}
