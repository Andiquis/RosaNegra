import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AttendanceAdminService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Obtener reporte de asistencias con filtros
   */
  async getAttendanceReport(
    idAdmin: number,
    filters: {
      fechaInicio?: string;
      fechaFin?: string;
      idSucursal?: number;
      idEmpleado?: number;
    },
  ) {
    const { fechaInicio, fechaFin, idSucursal, idEmpleado } = filters;
    
    // Fechas por defecto: último mes
    const hoy = new Date();
    const inicio = fechaInicio || new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().split('T')[0];
    const fin = fechaFin || hoy.toISOString().split('T')[0];

    let query = `
      SELECT 
        p.id_personal,
        p.codigo_empleado,
        u.nombre_user as nombre,
        u.foto_url_user as foto_url,
        p.cargo,
        s.nombre_sucursal,
        s.id_sucursal,
        COUNT(a.id_asistencia) as dias_trabajados,
        SUM(CASE WHEN a.estado = 'presente' THEN 1 ELSE 0 END) as dias_puntual,
        SUM(CASE WHEN a.estado = 'tardanza' THEN 1 ELSE 0 END) as dias_tardanza,
        SUM(COALESCE(a.minutos_tardanza, 0)) as total_minutos_tardanza,
        SUM(COALESCE(a.horas_trabajadas, 0)) as total_horas_trabajadas
      FROM t_personal p
      INNER JOIN t_usuarios u ON p.id_usuario = u.id_usuario
      INNER JOIN t_empresas e ON p.id_empresa = e.id_empresa
      INNER JOIN t_sucursal_personal sp ON sp.id_personal = p.id_personal
      INNER JOIN t_sucursales s ON sp.id_sucursal = s.id_sucursal
      LEFT JOIN t_asistencia a ON a.id_personal = p.id_personal 
        AND a.fecha BETWEEN ? AND ?
      WHERE e.id_usuario = ?
        AND sp.estado_asignacion = 'activo'
        AND p.estado_personal = 'activo'
    `;

    const params: any[] = [inicio, fin, idAdmin];

    if (idSucursal) {
      query += ` AND s.id_sucursal = ?`;
      params.push(idSucursal);
    }

    if (idEmpleado) {
      query += ` AND p.id_personal = ?`;
      params.push(idEmpleado);
    }

    query += ` GROUP BY p.id_personal, s.id_sucursal ORDER BY u.nombre_user`;

    const results = await this.dataSource.query(query, params);

    // Calcular estadísticas generales
    const totals = results.reduce(
      (acc: any, row: any) => {
        acc.totalDias += parseInt(row.dias_trabajados) || 0;
        acc.totalPuntuales += parseInt(row.dias_puntual) || 0;
        acc.totalTardanzas += parseInt(row.dias_tardanza) || 0;
        acc.totalMinutosTardanza += parseInt(row.total_minutos_tardanza) || 0;
        acc.totalHoras += parseFloat(row.total_horas_trabajadas) || 0;
        return acc;
      },
      { totalDias: 0, totalPuntuales: 0, totalTardanzas: 0, totalMinutosTardanza: 0, totalHoras: 0 },
    );

    const porcentajePuntualidad = totals.totalDias > 0 
      ? ((totals.totalPuntuales / totals.totalDias) * 100).toFixed(1) 
      : 0;

    return {
      periodo: { inicio, fin },
      estadisticas: {
        totalDiasTrabajados: totals.totalDias,
        diasPuntuales: totals.totalPuntuales,
        diasTardanza: totals.totalTardanzas,
        porcentajePuntualidad: parseFloat(porcentajePuntualidad as string),
        totalMinutosTardanza: totals.totalMinutosTardanza,
        totalHorasTrabajadas: parseFloat(totals.totalHoras.toFixed(2)),
      },
      empleados: results.map((r: any) => ({
        id: r.id_personal,
        codigo: r.codigo_empleado,
        nombre: r.nombre,
        foto_url: r.foto_url,
        cargo: r.cargo,
        sucursal: r.nombre_sucursal,
        diasTrabajados: parseInt(r.dias_trabajados) || 0,
        diasPuntual: parseInt(r.dias_puntual) || 0,
        diasTardanza: parseInt(r.dias_tardanza) || 0,
        minutosTardanza: parseInt(r.total_minutos_tardanza) || 0,
        horasTrabajadas: parseFloat(r.total_horas_trabajadas) || 0,
        porcentajePuntualidad: r.dias_trabajados > 0 
          ? ((r.dias_puntual / r.dias_trabajados) * 100).toFixed(1)
          : '0',
      })),
    };
  }

  /**
   * Obtener detalle de asistencias de un empleado
   */
  async getEmployeeAttendanceDetail(
    idAdmin: number,
    idEmpleado: number,
    fechaInicio?: string,
    fechaFin?: string,
  ) {
    const hoy = new Date();
    const inicio = fechaInicio || new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().split('T')[0];
    const fin = fechaFin || hoy.toISOString().split('T')[0];

    // Verificar que el empleado pertenece al admin
    const empleadoCheck = await this.dataSource.query(`
      SELECT p.id_personal FROM t_personal p
      INNER JOIN t_empresas e ON p.id_empresa = e.id_empresa
      WHERE p.id_personal = ? AND e.id_usuario = ?
    `, [idEmpleado, idAdmin]);

    if (!empleadoCheck.length) {
      throw new Error('Empleado no encontrado');
    }

    const detalle = await this.dataSource.query(`
      SELECT 
        a.id_asistencia,
        a.fecha,
        a.hora_entrada_programada,
        a.hora_salida_programada,
        a.hora_entrada_real,
        a.hora_salida_real,
        a.minutos_tardanza,
        a.horas_trabajadas,
        a.estado,
        s.nombre_sucursal
      FROM t_asistencia a
      INNER JOIN t_sucursales s ON a.id_sucursal = s.id_sucursal
      WHERE a.id_personal = ? AND a.fecha BETWEEN ? AND ?
      ORDER BY a.fecha DESC
    `, [idEmpleado, inicio, fin]);

    return {
      periodo: { inicio, fin },
      registros: detalle.map((r: any) => ({
        id: r.id_asistencia,
        fecha: r.fecha,
        sucursal: r.nombre_sucursal,
        horaProgramadaEntrada: r.hora_entrada_programada,
        horaProgramadaSalida: r.hora_salida_programada,
        horaEntrada: r.hora_entrada_real,
        horaSalida: r.hora_salida_real,
        minutosTardanza: r.minutos_tardanza || 0,
        horasTrabajadas: r.horas_trabajadas || 0,
        estado: r.estado,
      })),
    };
  }

  /**
   * Obtener sucursales del admin para filtros
   */
  async getSucursalesAdmin(idAdmin: number) {
    return this.dataSource.query(`
      SELECT s.id_sucursal, s.nombre_sucursal
      FROM t_sucursales s
      INNER JOIN t_empresas e ON s.id_empresa = e.id_empresa
      WHERE e.id_usuario = ?
      ORDER BY s.nombre_sucursal
    `, [idAdmin]);
  }
}
