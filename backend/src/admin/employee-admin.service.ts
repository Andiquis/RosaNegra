import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Personal, EstadoPersonal } from './entities/personal.entity';
import { SucursalPersonal, EstadoAsignacion } from './entities/sucursal-personal.entity';
import { CreateEmpleadoDto, UpdateEmpleadoDto, AsignarSucursalDto } from './dto/employee.dto';

@Injectable()
export class EmployeeAdminService {
  constructor(
    @InjectRepository(Personal)
    private readonly personalRepository: Repository<Personal>,
    @InjectRepository(SucursalPersonal)
    private readonly sucursalPersonalRepository: Repository<SucursalPersonal>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Obtener usuarios disponibles para convertir a empleados
   * (usuarios con código de invitación que NO están en t_personal)
   */
  async getUsuariosDisponibles(idAdmin: number): Promise<any[]> {
    const query = `
      SELECT DISTINCT
        u.id_usuario as id,
        u.nombre_user as nombre,
        u.email_user as email,
        u.dni_user as dni,
        u.telefono_user as telefono,
        u.codigo_de_invitacion as codigoInvitacion,
        u.fecha_creacion as fechaCreacion,
        u.activo,
        e.nombre_empresa,
        e.id_empresa
      FROM t_usuarios u
      INNER JOIN t_empresas e ON u.codigo_de_invitacion = e.codigo_de_empresa
      WHERE e.id_usuario = ?
        AND u.activo = 1
        AND u.id_usuario NOT IN (
          SELECT p.id_usuario 
          FROM t_personal p 
          WHERE p.id_empresa = e.id_empresa
        )
      ORDER BY u.fecha_creacion DESC
    `;
    return this.dataSource.query(query, [idAdmin]);
  }

  /**
   * Obtener todos los empleados de las empresas del admin
   */
  async getEmpleados(idAdmin: number): Promise<any[]> {
    const query = `
      SELECT 
        p.id_personal,
        p.id_usuario,
        p.id_empresa,
        p.codigo_empleado,
        p.cargo,
        p.departamento,
        p.salario,
        p.moneda,
        p.turno,
        p.tipo_contrato,
        p.estado_personal,
        p.fecha_contratacion,
        p.fecha_creacion,
        u.nombre_user,
        u.email_user,
        u.dni_user,
        u.telefono_user,
        u.foto_url_user,
        e.nombre_empresa,
        (
          SELECT GROUP_CONCAT(
            CONCAT(s.nombre_sucursal, IF(sp.es_responsable, ' (Responsable)', ''))
            SEPARATOR ', '
          )
          FROM t_sucursal_personal sp
          INNER JOIN t_sucursales s ON sp.id_sucursal = s.id_sucursal
          WHERE sp.id_personal = p.id_personal AND sp.estado_asignacion = 'activo'
        ) as sucursales_asignadas
      FROM t_personal p
      INNER JOIN t_usuarios u ON p.id_usuario = u.id_usuario
      INNER JOIN t_empresas e ON p.id_empresa = e.id_empresa
      WHERE e.id_usuario = ?
      ORDER BY p.estado_personal = 'activo' DESC, p.fecha_creacion DESC
    `;
    return this.dataSource.query(query, [idAdmin]);
  }

  /**
   * Obtener detalle de un empleado específico
   */
  async getEmpleadoDetalle(idPersonal: number, idAdmin: number): Promise<any> {
    const query = `
      SELECT 
        p.*,
        u.nombre_user,
        u.email_user,
        u.dni_user,
        u.telefono_user,
        u.foto_url_user,
        u.direccion_user,
        e.nombre_empresa
      FROM t_personal p
      INNER JOIN t_usuarios u ON p.id_usuario = u.id_usuario
      INNER JOIN t_empresas e ON p.id_empresa = e.id_empresa
      WHERE p.id_personal = ? AND e.id_usuario = ?
    `;
    
    const result = await this.dataSource.query(query, [idPersonal, idAdmin]);
    if (!result || result.length === 0) {
      throw new NotFoundException('Empleado no encontrado');
    }

    // Obtener sucursales asignadas
    const sucursales = await this.dataSource.query(`
      SELECT 
        sp.id_sucursal,
        sp.es_responsable,
        sp.estado_asignacion,
        sp.fecha_asignacion,
        s.nombre_sucursal,
        s.direccion_sucursal,
        s.ciudad_sucursal
      FROM t_sucursal_personal sp
      INNER JOIN t_sucursales s ON sp.id_sucursal = s.id_sucursal
      WHERE sp.id_personal = ?
      ORDER BY sp.estado_asignacion = 'activo' DESC, sp.fecha_asignacion DESC
    `, [idPersonal]);

    return {
      ...result[0],
      sucursales,
    };
  }

  /**
   * Convertir un usuario a empleado
   */
  async crearEmpleado(idAdmin: number, dto: CreateEmpleadoDto): Promise<any> {
    // Verificar que el usuario existe y tiene código de invitación de una empresa del admin
    const usuario = await this.dataSource.query(`
      SELECT 
        u.id_usuario,
        u.nombre_user,
        u.codigo_de_invitacion,
        e.id_empresa,
        e.nombre_empresa
      FROM t_usuarios u
      INNER JOIN t_empresas e ON u.codigo_de_invitacion = e.codigo_de_empresa
      WHERE u.id_usuario = ? AND e.id_usuario = ?
    `, [dto.id_usuario, idAdmin]);

    if (!usuario || usuario.length === 0) {
      throw new BadRequestException('Usuario no válido o no pertenece a tus empresas');
    }

    const { id_empresa, nombre_empresa, nombre_user } = usuario[0];

    // Verificar que no sea ya empleado de esa empresa
    const yaEsEmpleado = await this.personalRepository.findOne({
      where: { id_usuario: dto.id_usuario, id_empresa },
    });

    if (yaEsEmpleado) {
      throw new ConflictException('Este usuario ya es empleado de esta empresa');
    }

    // Generar código de empleado
    const codigo_empleado = await this.generarCodigoEmpleado(id_empresa);

    // Crear el registro en t_personal con todos los campos
    const nuevoEmpleado = new Personal();
    nuevoEmpleado.id_usuario = dto.id_usuario;
    nuevoEmpleado.id_empresa = id_empresa;
    nuevoEmpleado.codigo_empleado = codigo_empleado;
    
    // Información laboral
    nuevoEmpleado.cargo = dto.cargo;
    nuevoEmpleado.departamento = dto.departamento || null;
    nuevoEmpleado.tipo_contrato = (dto.tipo_contrato as any) || 'plazo_fijo';
    nuevoEmpleado.fecha_contratacion = dto.fecha_contratacion || new Date();
    
    // Remuneración
    nuevoEmpleado.salario = dto.salario || null;
    nuevoEmpleado.moneda = (dto.moneda as any) || 'PEN';
    nuevoEmpleado.comision_porcentaje = dto.comision_porcentaje || 0;
    
    // Horario
    nuevoEmpleado.turno = (dto.turno as any) || 'mañana';
    nuevoEmpleado.dias_laborales = dto.dias_laborales || '1,2,3,4,5';
    nuevoEmpleado.hora_entrada_programada = dto.hora_entrada_programada || '09:00:00';
    nuevoEmpleado.hora_salida_programada = dto.hora_salida_programada || '18:00:00';
    nuevoEmpleado.minutos_tolerancia = dto.minutos_tolerancia || 15;
    nuevoEmpleado.horario_general = dto.horario_general || null;
    
    nuevoEmpleado.estado_personal = EstadoPersonal.ACTIVO;

    const empleadoGuardado = await this.personalRepository.save(nuevoEmpleado);

    // Si se especificaron sucursales, asignar a todas
    const sucursalesAsignadas: string[] = [];
    if (dto.sucursales && dto.sucursales.length > 0) {
      for (const sucursal of dto.sucursales) {
        try {
          await this.asignarASucursal(empleadoGuardado.id_personal, {
            id_sucursal: sucursal.id_sucursal,
            es_responsable: sucursal.es_responsable || false,
          });
          sucursalesAsignadas.push(sucursal.id_sucursal.toString());
        } catch (error) {
          // Continuar con otras sucursales si una falla
          console.warn(`No se pudo asignar a sucursal ${sucursal.id_sucursal}:`, error.message);
        }
      }
    }

    return {
      success: true,
      message: `${nombre_user} fue convertido a empleado de ${nombre_empresa}`,
      empleado: empleadoGuardado,
      sucursales_asignadas: sucursalesAsignadas.length,
    };
  }

  /**
   * Actualizar datos de un empleado
   */
  async actualizarEmpleado(
    idPersonal: number,
    idAdmin: number,
    dto: UpdateEmpleadoDto,
  ): Promise<any> {
    // Verificar que el empleado existe y pertenece a una empresa del admin
    const empleado = await this.getEmpleadoDetalle(idPersonal, idAdmin);

    // Construir objeto de actualización solo con campos presentes
    const updateData: any = {};
    
    if (dto.cargo !== undefined) updateData.cargo = dto.cargo;
    if (dto.departamento !== undefined) updateData.departamento = dto.departamento;
    if (dto.salario !== undefined) updateData.salario = dto.salario;
    if (dto.moneda !== undefined) updateData.moneda = dto.moneda;
    if (dto.turno !== undefined) updateData.turno = dto.turno;
    if (dto.tipo_contrato !== undefined) updateData.tipo_contrato = dto.tipo_contrato;
    if (dto.estado_personal !== undefined) updateData.estado_personal = dto.estado_personal;
    
    // Campos de horario
    if (dto.dias_laborales !== undefined) updateData.dias_laborales = dto.dias_laborales;
    if (dto.hora_entrada_programada !== undefined) updateData.hora_entrada_programada = dto.hora_entrada_programada;
    if (dto.hora_salida_programada !== undefined) updateData.hora_salida_programada = dto.hora_salida_programada;
    if (dto.minutos_tolerancia !== undefined) updateData.minutos_tolerancia = dto.minutos_tolerancia;

    await this.personalRepository.update(idPersonal, updateData);

    return {
      success: true,
      message: 'Empleado actualizado correctamente',
    };
  }

  /**
   * Desactivar empleado
   */
  async desactivarEmpleado(idPersonal: number, idAdmin: number): Promise<any> {
    await this.getEmpleadoDetalle(idPersonal, idAdmin);

    await this.personalRepository.update(idPersonal, {
      estado_personal: EstadoPersonal.INACTIVO,
      fecha_cese: new Date(),
    });

    // Desactivar todas las asignaciones
    await this.dataSource.query(`
      UPDATE t_sucursal_personal 
      SET estado_asignacion = 'inactivo', fecha_desasignacion = NOW()
      WHERE id_personal = ?
    `, [idPersonal]);

    return {
      success: true,
      message: 'Empleado desactivado correctamente',
    };
  }

  /**
   * Asignar empleado a sucursal
   */
  async asignarASucursal(idPersonal: number, dto: AsignarSucursalDto): Promise<any> {
    // Verificar que no esté ya asignado
    const yaAsignado = await this.sucursalPersonalRepository.findOne({
      where: {
        id_personal: idPersonal,
        id_sucursal: dto.id_sucursal,
        estado_asignacion: EstadoAsignacion.ACTIVO,
      },
    });

    if (yaAsignado) {
      throw new ConflictException('El empleado ya está asignado a esta sucursal');
    }

    // Verificar si existe una asignación inactiva
    const asignacionInactiva = await this.sucursalPersonalRepository.findOne({
      where: {
        id_personal: idPersonal,
        id_sucursal: dto.id_sucursal,
        estado_asignacion: EstadoAsignacion.INACTIVO,
      },
    });

    if (asignacionInactiva) {
      // Reactivar usando query raw
      await this.dataSource.query(`
        UPDATE t_sucursal_personal 
        SET estado_asignacion = 'activo', 
            es_responsable = ?, 
            fecha_desasignacion = NULL
        WHERE id_personal = ? AND id_sucursal = ?
      `, [dto.es_responsable ? 1 : 0, idPersonal, dto.id_sucursal]);
    } else {
      // Crear nueva asignación
      const nuevaAsignacion = this.sucursalPersonalRepository.create({
        id_sucursal: dto.id_sucursal,
        id_personal: idPersonal,
        es_responsable: dto.es_responsable || false,
        estado_asignacion: EstadoAsignacion.ACTIVO,
      });
      await this.sucursalPersonalRepository.save(nuevaAsignacion);
    }

    return {
      success: true,
      message: 'Empleado asignado a sucursal correctamente',
    };
  }

  /**
   * Desasignar empleado de sucursal
   */
  async desasignarDeSucursal(idPersonal: number, idSucursal: number): Promise<any> {
    await this.dataSource.query(`
      UPDATE t_sucursal_personal 
      SET estado_asignacion = 'inactivo', fecha_desasignacion = NOW()
      WHERE id_personal = ? AND id_sucursal = ?
    `, [idPersonal, idSucursal]);

    return {
      success: true,
      message: 'Empleado desasignado de la sucursal',
    };
  }

  /**
   * Obtener sucursales disponibles para asignar
   */
  async getSucursalesDisponibles(idAdmin: number): Promise<any[]> {
    const query = `
      SELECT 
        s.id_sucursal,
        s.codigo_sucursal,
        s.nombre_sucursal,
        s.ciudad_sucursal,
        e.nombre_empresa
      FROM t_sucursales s
      INNER JOIN t_empresas e ON s.id_empresa = e.id_empresa
      WHERE e.id_usuario = ? AND s.estado_sucursal = 'activa'
      ORDER BY e.nombre_empresa, s.nombre_sucursal
    `;
    return this.dataSource.query(query, [idAdmin]);
  }

  /**
   * Obtener horarios de empleados agrupados por sucursal
   */
  async getHorariosEmpleados(idAdmin: number): Promise<any> {
    // Obtener sucursales del admin
    const sucursales = await this.dataSource.query(`
      SELECT 
        s.id_sucursal,
        s.nombre_sucursal,
        s.codigo_sucursal,
        e.nombre_empresa,
        e.id_empresa
      FROM t_sucursales s
      INNER JOIN t_empresas e ON s.id_empresa = e.id_empresa
      WHERE e.id_usuario = ? AND s.estado_sucursal = 'activa'
      ORDER BY e.nombre_empresa, s.nombre_sucursal
    `, [idAdmin]);

    // Para cada sucursal, obtener empleados con sus horarios
    const resultado: any[] = [];

    for (const sucursal of sucursales) {
      const empleados = await this.dataSource.query(`
        SELECT 
          p.id_personal,
          p.codigo_empleado,
          p.cargo,
          p.turno,
          p.dias_laborales,
          p.hora_entrada_programada,
          p.hora_salida_programada,
          p.minutos_tolerancia,
          p.estado_personal,
          u.nombre_user as nombre,
          u.foto_url_user as foto_url,
          sp.es_responsable
        FROM t_personal p
        INNER JOIN t_usuarios u ON p.id_usuario = u.id_usuario
        INNER JOIN t_sucursal_personal sp ON sp.id_personal = p.id_personal
        WHERE sp.id_sucursal = ?
          AND sp.estado_asignacion = 'activo'
          AND p.estado_personal = 'activo'
        ORDER BY u.nombre_user
      `, [sucursal.id_sucursal]);

      resultado.push({
        sucursal: {
          id: sucursal.id_sucursal,
          nombre: sucursal.nombre_sucursal,
          codigo: sucursal.codigo_sucursal,
          empresa: sucursal.nombre_empresa,
        },
        empleados: empleados.map((emp: any) => ({
          id: emp.id_personal,
          codigo: emp.codigo_empleado,
          nombre: emp.nombre,
          cargo: emp.cargo,
          foto_url: emp.foto_url,
          es_responsable: emp.es_responsable === 1,
          turno: emp.turno,
          dias_laborales: emp.dias_laborales?.split(',').map((d: string) => parseInt(d)) || [],
          hora_entrada: emp.hora_entrada_programada,
          hora_salida: emp.hora_salida_programada,
          tolerancia: emp.minutos_tolerancia,
        })),
      });
    }

    return resultado;
  }

  /**
   * Generar código de empleado único
   */
  private async generarCodigoEmpleado(idEmpresa: number): Promise<string> {
    const count = await this.personalRepository.count({ where: { id_empresa: idEmpresa } });
    const numero = (count + 1).toString().padStart(4, '0');
    return `EMP-${idEmpresa}-${numero}`;
  }
}

