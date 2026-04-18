import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import {
  SolicitudSucursal,
  EstadoSolicitud,
} from './entities/solicitud-sucursal.entity';
import { CrearSolicitudSucursalDto } from './dto/crear-solicitud-sucursal.dto';
import { AprobarSolicitudDto } from './dto/aprobar-solicitud.dto';
import { RechazarSolicitudDto } from './dto/rechazar-solicitud.dto';

@Injectable()
export class SolicitudesSucursalService {
  constructor(
    @InjectRepository(SolicitudSucursal)
    private readonly solicitudRepository: Repository<SolicitudSucursal>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Crear una nueva solicitud de unión a sucursal
   */
  async crearSolicitud(
    id_usuario: number,
    dto: CrearSolicitudSucursalDto,
  ): Promise<SolicitudSucursal> {
    // Verificar que la sucursal existe y obtener su ID
    const sucursal = await this.dataSource.query(
      `SELECT id_sucursal, id_empresa, nombre_sucursal, estado_sucursal 
       FROM t_sucursales 
       WHERE codigo_sucursal = ? AND estado_sucursal = 'activa'`,
      [dto.codigo_sucursal],
    );

    if (!sucursal || sucursal.length === 0) {
      throw new NotFoundException(
        `No se encontró una sucursal activa con el código: ${dto.codigo_sucursal}`,
      );
    }

    const sucursalData = sucursal[0];

    // Verificar si ya existe una solicitud pendiente
    const solicitudExistente = await this.solicitudRepository.findOne({
      where: {
        id_usuario,
        id_sucursal: sucursalData.id_sucursal,
        estado: EstadoSolicitud.PENDIENTE,
      },
    });

    if (solicitudExistente) {
      throw new ConflictException(
        `Ya tienes una solicitud pendiente para la sucursal: ${sucursalData.nombre_sucursal}`,
      );
    }

    // Verificar si ya es personal de esa sucursal
    const yaEsPersonal = await this.dataSource.query(
      `SELECT sp.id_sucursal 
       FROM t_sucursal_personal sp
       INNER JOIN t_personal p ON sp.id_personal = p.id_personal
       WHERE p.id_usuario = ? AND sp.id_sucursal = ? AND sp.estado_asignacion = 'activo'`,
      [id_usuario, sucursalData.id_sucursal],
    );

    if (yaEsPersonal && yaEsPersonal.length > 0) {
      throw new ConflictException(
        `Ya eres parte del personal de la sucursal: ${sucursalData.nombre_sucursal}`,
      );
    }

    // Crear la solicitud
    const nuevaSolicitud = this.solicitudRepository.create({
      id_usuario,
      codigo_sucursal: dto.codigo_sucursal,
      id_sucursal: sucursalData.id_sucursal,
      mensaje_usuario: dto.mensaje_usuario,
      estado: EstadoSolicitud.PENDIENTE,
    });

    return await this.solicitudRepository.save(nuevaSolicitud);
  }

  /**
   * Obtener solicitudes pendientes de una sucursal específica
   */
  async obtenerSolicitudesPorSucursal(
    id_sucursal: number,
    estado?: EstadoSolicitud,
  ): Promise<any[]> {
    const query = `
      SELECT 
        s.id_solicitud,
        s.id_usuario,
        s.codigo_sucursal,
        s.id_sucursal,
        s.estado,
        s.mensaje_usuario,
        s.motivo_rechazo,
        s.fecha_solicitud,
        s.fecha_respuesta,
        s.respondido_por,
        u.nombre_user,
        u.email_user,
        u.telefono_user,
        u.dni_user,
        u.foto_url_user,
        resp.nombre_user as respondido_por_nombre
      FROM t_solicitudes_sucursal s
      INNER JOIN t_usuarios u ON s.id_usuario = u.id_usuario
      LEFT JOIN t_usuarios resp ON s.respondido_por = resp.id_usuario
      WHERE s.id_sucursal = ?
      ${estado ? 'AND s.estado = ?' : ''}
      ORDER BY s.fecha_solicitud DESC
    `;

    const params = estado ? [id_sucursal, estado] : [id_sucursal];
    return await this.dataSource.query(query, params);
  }

  /**
   * Obtener todas las solicitudes de todas las sucursales de una empresa
   */
  async obtenerSolicitudesPorEmpresa(
    id_empresa: number,
    estado?: EstadoSolicitud,
  ): Promise<any[]> {
    const query = `
      SELECT 
        s.id_solicitud,
        s.id_usuario,
        s.codigo_sucursal,
        s.id_sucursal,
        s.estado,
        s.mensaje_usuario,
        s.motivo_rechazo,
        s.fecha_solicitud,
        s.fecha_respuesta,
        s.respondido_por,
        u.nombre_user,
        u.email_user,
        u.telefono_user,
        u.dni_user,
        u.foto_url_user,
        suc.nombre_sucursal,
        suc.ciudad_sucursal,
        resp.nombre_user as respondido_por_nombre
      FROM t_solicitudes_sucursal s
      INNER JOIN t_usuarios u ON s.id_usuario = u.id_usuario
      INNER JOIN t_sucursales suc ON s.id_sucursal = suc.id_sucursal
      LEFT JOIN t_usuarios resp ON s.respondido_por = resp.id_usuario
      WHERE suc.id_empresa = ?
      ${estado ? 'AND s.estado = ?' : ''}
      ORDER BY s.fecha_solicitud DESC
    `;

    const params = estado ? [id_empresa, estado] : [id_empresa];
    return await this.dataSource.query(query, params);
  }

  /**
   * Obtener solicitudes de un usuario específico
   */
  async obtenerSolicitudesPorUsuario(id_usuario: number): Promise<any[]> {
    const query = `
      SELECT 
        s.id_solicitud,
        s.codigo_sucursal,
        s.id_sucursal,
        s.estado,
        s.mensaje_usuario,
        s.motivo_rechazo,
        s.fecha_solicitud,
        s.fecha_respuesta,
        suc.nombre_sucursal,
        suc.direccion_sucursal,
        suc.ciudad_sucursal,
        emp.nombre_empresa,
        emp.logo_url
      FROM t_solicitudes_sucursal s
      INNER JOIN t_sucursales suc ON s.id_sucursal = suc.id_sucursal
      INNER JOIN t_empresas emp ON suc.id_empresa = emp.id_empresa
      WHERE s.id_usuario = ?
      ORDER BY s.fecha_solicitud DESC
    `;

    return await this.dataSource.query(query, [id_usuario]);
  }

  /**
   * Obtener detalle de una solicitud
   */
  async obtenerDetalleSolicitud(id_solicitud: number): Promise<any> {
    const query = `
      SELECT 
        s.id_solicitud,
        s.id_usuario,
        s.codigo_sucursal,
        s.id_sucursal,
        s.estado,
        s.mensaje_usuario,
        s.motivo_rechazo,
        s.fecha_solicitud,
        s.fecha_respuesta,
        s.respondido_por,
        u.nombre_user,
        u.email_user,
        u.telefono_user,
        u.dni_user,
        u.direccion_user,
        u.foto_url_user,
        suc.nombre_sucursal,
        suc.direccion_sucursal,
        suc.ciudad_sucursal,
        suc.departamento_sucursal,
        emp.id_empresa,
        emp.nombre_empresa,
        emp.logo_url,
        resp.nombre_user as respondido_por_nombre
      FROM t_solicitudes_sucursal s
      INNER JOIN t_usuarios u ON s.id_usuario = u.id_usuario
      INNER JOIN t_sucursales suc ON s.id_sucursal = suc.id_sucursal
      INNER JOIN t_empresas emp ON suc.id_empresa = emp.id_empresa
      LEFT JOIN t_usuarios resp ON s.respondido_por = resp.id_usuario
      WHERE s.id_solicitud = ?
    `;

    const result = await this.dataSource.query(query, [id_solicitud]);

    if (!result || result.length === 0) {
      throw new NotFoundException(
        `No se encontró la solicitud con ID: ${id_solicitud}`,
      );
    }

    return result[0];
  }

  /**
   * Aprobar una solicitud y crear el registro de personal
   */
  async aprobarSolicitud(
    id_solicitud: number,
    id_admin: number,
    dto: AprobarSolicitudDto,
  ): Promise<any> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar que la solicitud existe y está pendiente
      const solicitud = await this.obtenerDetalleSolicitud(id_solicitud);

      if (!solicitud) {
        throw new NotFoundException(
          `No se encontró la solicitud con ID: ${id_solicitud}`,
        );
      }

      if (solicitud.estado !== EstadoSolicitud.PENDIENTE) {
        throw new BadRequestException(
          `La solicitud ya fue ${solicitud.estado}. No se puede procesar nuevamente.`,
        );
      }

      // Verificar que el admin tiene permisos sobre esa empresa
      const adminEmpresa = await queryRunner.query(
        `SELECT p.id_empresa 
         FROM t_personal p 
         WHERE p.id_usuario = ? AND p.id_empresa = ? AND p.estado_personal = 'activo'`,
        [id_admin, solicitud.id_empresa],
      );

      if (!adminEmpresa || adminEmpresa.length === 0) {
        throw new ForbiddenException(
          'No tienes permisos para aprobar solicitudes de esta empresa',
        );
      }

      // 1. Crear registro en t_personal
      const resultPersonal = await queryRunner.query(
        `INSERT INTO t_personal (
          id_usuario, 
          id_empresa, 
          cargo, 
          departamento, 
          salario, 
          moneda, 
          comision_porcentaje,
          turno,
          estado_personal
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
        [
          solicitud.id_usuario,
          solicitud.id_empresa,
          dto.cargo,
          dto.departamento || null,
          dto.salario || null,
          dto.moneda || 'PEN',
          dto.comision_porcentaje || 0,
          dto.turno || 'mañana',
        ],
      );

      const id_personal = resultPersonal.insertId;

      // 2. Asignar a la sucursal en t_sucursal_personal
      await queryRunner.query(
        `INSERT INTO t_sucursal_personal (
          id_sucursal, 
          id_personal, 
          estado_asignacion,
          es_responsable
        ) VALUES (?, ?, 'activo', ?)`,
        [solicitud.id_sucursal, id_personal, dto.es_responsable ? 1 : 0],
      );

      // 3. Asignar rol si se especificó
      if (dto.id_rol) {
        await queryRunner.query(
          `INSERT INTO t_usuario_roles (
            id_usuario, 
            id_rol, 
            estado_asignacion_rol,
            asignado_por
          ) VALUES (?, ?, 'activo', ?)`,
          [solicitud.id_usuario, dto.id_rol, id_admin],
        );
      }

      // 4. Actualizar la solicitud como aprobada
      await queryRunner.query(
        `UPDATE t_solicitudes_sucursal 
         SET estado = 'aprobada', 
             fecha_respuesta = NOW(), 
             respondido_por = ?
         WHERE id_solicitud = ?`,
        [id_admin, id_solicitud],
      );

      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'Solicitud aprobada exitosamente',
        id_personal,
        usuario: solicitud.nombre_user,
        sucursal: solicitud.nombre_sucursal,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Rechazar una solicitud
   */
  async rechazarSolicitud(
    id_solicitud: number,
    id_admin: number,
    dto: RechazarSolicitudDto,
  ): Promise<any> {
    // Verificar que la solicitud existe y está pendiente
    const solicitud = await this.obtenerDetalleSolicitud(id_solicitud);

    if (!solicitud) {
      throw new NotFoundException(
        `No se encontró la solicitud con ID: ${id_solicitud}`,
      );
    }

    if (solicitud.estado !== EstadoSolicitud.PENDIENTE) {
      throw new BadRequestException(
        `La solicitud ya fue ${solicitud.estado}. No se puede procesar nuevamente.`,
      );
    }

    // Verificar que el admin tiene permisos sobre esa empresa
    const adminEmpresa = await this.dataSource.query(
      `SELECT p.id_empresa 
       FROM t_personal p 
       WHERE p.id_usuario = ? AND p.id_empresa = ? AND p.estado_personal = 'activo'`,
      [id_admin, solicitud.id_empresa],
    );

    if (!adminEmpresa || adminEmpresa.length === 0) {
      throw new ForbiddenException(
        'No tienes permisos para rechazar solicitudes de esta empresa',
      );
    }

    // Actualizar la solicitud como rechazada
    await this.dataSource.query(
      `UPDATE t_solicitudes_sucursal 
       SET estado = 'rechazada', 
           fecha_respuesta = NOW(), 
           respondido_por = ?,
           motivo_rechazo = ?
       WHERE id_solicitud = ?`,
      [id_admin, dto.motivo_rechazo, id_solicitud],
    );

    return {
      success: true,
      message: 'Solicitud rechazada',
      usuario: solicitud.nombre_user,
      sucursal: solicitud.nombre_sucursal,
    };
  }

  /**
   * Cancelar una solicitud propia (por el usuario)
   */
  async cancelarSolicitud(
    id_solicitud: number,
    id_usuario: number,
  ): Promise<any> {
    const solicitud = await this.solicitudRepository.findOne({
      where: { id_solicitud },
    });

    if (!solicitud) {
      throw new NotFoundException(
        `No se encontró la solicitud con ID: ${id_solicitud}`,
      );
    }

    if (solicitud.id_usuario !== id_usuario) {
      throw new ForbiddenException('No puedes cancelar esta solicitud');
    }

    if (solicitud.estado !== EstadoSolicitud.PENDIENTE) {
      throw new BadRequestException(
        `La solicitud ya fue ${solicitud.estado}. No se puede cancelar.`,
      );
    }

    await this.solicitudRepository.delete(id_solicitud);

    return {
      success: true,
      message: 'Solicitud cancelada exitosamente',
    };
  }

  /**
   * Obtener estadísticas de solicitudes por sucursal
   */
  async obtenerEstadisticasSucursal(id_sucursal: number): Promise<any> {
    const query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as pendientes,
        SUM(CASE WHEN estado = 'aprobada' THEN 1 ELSE 0 END) as aprobadas,
        SUM(CASE WHEN estado = 'rechazada' THEN 1 ELSE 0 END) as rechazadas
      FROM t_solicitudes_sucursal
      WHERE id_sucursal = ?
    `;

    const result = await this.dataSource.query(query, [id_sucursal]);
    return result[0];
  }

  /**
   * Obtener estadísticas de solicitudes por empresa
   */
  async obtenerEstadisticasEmpresa(id_empresa: number): Promise<any> {
    const query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN s.estado = 'pendiente' THEN 1 ELSE 0 END) as pendientes,
        SUM(CASE WHEN s.estado = 'aprobada' THEN 1 ELSE 0 END) as aprobadas,
        SUM(CASE WHEN s.estado = 'rechazada' THEN 1 ELSE 0 END) as rechazadas
      FROM t_solicitudes_sucursal s
      INNER JOIN t_sucursales suc ON s.id_sucursal = suc.id_sucursal
      WHERE suc.id_empresa = ?
    `;

    const result = await this.dataSource.query(query, [id_empresa]);
    return result[0];
  }

  /**
   * Obtener todas las solicitudes (Admin)
   */
  async obtenerTodasSolicitudes(estado?: EstadoSolicitud): Promise<any[]> {
    let query = `
      SELECT 
        s.id_solicitud,
        s.codigo_sucursal,
        s.id_sucursal,
        s.id_usuario,
        s.estado,
        s.mensaje_usuario,
        s.motivo_rechazo,
        s.fecha_solicitud,
        s.fecha_respuesta,
        u.username as nombre_user,
        u.email as email_user,
        u.telefono as telefono_user,
        u.dni as dni_user,
        suc.nombre_sucursal,
        suc.direccion_sucursal,
        suc.ciudad_sucursal,
        suc.departamento_sucursal,
        emp.nombre_empresa,
        emp.logo_url
      FROM t_solicitudes_sucursal s
      INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
      INNER JOIN t_sucursales suc ON s.id_sucursal = suc.id_sucursal
      INNER JOIN t_empresas emp ON suc.id_empresa = emp.id_empresa
    `;

    const params: any[] = [];

    if (estado) {
      query += ' WHERE s.estado = ?';
      params.push(estado);
    }

    query += ' ORDER BY s.fecha_solicitud DESC';

    return await this.dataSource.query(query, params);
  }
}
