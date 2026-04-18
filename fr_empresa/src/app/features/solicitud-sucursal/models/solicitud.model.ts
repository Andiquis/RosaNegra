export enum EstadoSolicitud {
  PENDIENTE = 'pendiente',
  APROBADA = 'aprobada',
  RECHAZADA = 'rechazada',
}

export interface SolicitudSucursal {
  id_solicitud: number;
  id_usuario: number;
  codigo_sucursal: string;
  id_sucursal: number;
  estado: EstadoSolicitud;
  mensaje_usuario?: string;
  motivo_rechazo?: string;
  fecha_solicitud: string;
  fecha_respuesta?: string;
  respondido_por?: number;
}

export interface SolicitudDetalle extends SolicitudSucursal {
  nombre_user: string;
  email_user: string;
  telefono_user?: string;
  dni_user?: string;
  nombre_sucursal: string;
  direccion_sucursal?: string;
  ciudad_sucursal?: string;
  departamento_sucursal?: string;
  nombre_empresa: string;
  logo_url?: string;
  respondido_por_nombre?: string;
}

export interface CrearSolicitudDto {
  codigo_sucursal: string;
  mensaje_usuario?: string;
}

export interface SolicitudUsuario {
  id_solicitud: number;
  codigo_sucursal: string;
  id_sucursal: number;
  id_usuario?: number;
  estado: EstadoSolicitud;
  mensaje_usuario?: string;
  motivo_rechazo?: string;
  fecha_solicitud: string;
  fecha_respuesta?: string;
  nombre_user?: string;
  email_user?: string;
  telefono_user?: string;
  dni_user?: string;
  nombre_sucursal: string;
  direccion_sucursal?: string;
  ciudad_sucursal?: string;
  departamento_sucursal?: string;
  nombre_empresa: string;
  logo_url?: string;
}
