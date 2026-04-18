import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Company, CompanyStatus } from './entities/company.entity';
import { CompanyLoginDto } from './dto/company-login.dto';
import { CompanyLoginResponseDto } from './dto/company-login-response.dto';

@Injectable()
export class CompanyService {
  private readonly logger = new Logger(CompanyService.name);

  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Login de sucursal con código y contraseña
   */
  async loginCompany(
    branchLoginDto: CompanyLoginDto,
  ): Promise<CompanyLoginResponseDto> {
    const { codigoSucursal, password } = branchLoginDto;

    this.logger.log(`Intento de login de sucursal: ${codigoSucursal}`);
    this.logger.debug(`Password recibido length: ${password?.length}`);

    // Buscar sucursal por código
    const branch = await this.companyRepository.findOne({
      where: { codigoSucursal: codigoSucursal },
    });

    if (!branch) {
      this.logger.warn(`Sucursal no encontrada: ${codigoSucursal}`);
      throw new UnauthorizedException(
        'Código de sucursal o contraseña incorrectos',
      );
    }

    this.logger.debug(`Sucursal encontrada: ${branch.nombreSucursal}`);
    this.logger.debug(`Hash en BD length: ${branch.passwordSucursal?.length}`);
    this.logger.debug(
      `Hash preview: ${branch.passwordSucursal?.substring(0, 30)}...`,
    );

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(
      password,
      branch.passwordSucursal,
    );

    this.logger.debug(`Password válido: ${isPasswordValid}`);

    if (!isPasswordValid) {
      this.logger.warn(
        `Contraseña incorrecta para sucursal: ${codigoSucursal}`,
      );
      throw new UnauthorizedException(
        'Código de sucursal o contraseña incorrectos',
      );
    }

    // Verificar estado de la sucursal
    if (branch.estadoSucursal === CompanyStatus.BLOCKED) {
      this.logger.warn(
        `Intento de login de sucursal bloqueada: ${codigoSucursal}`,
      );
      throw new ForbiddenException(
        'La sucursal está bloqueada. Contacte al administrador.',
      );
    }

    if (branch.estadoSucursal === CompanyStatus.INACTIVE) {
      this.logger.warn(
        `Intento de login de sucursal inactiva: ${codigoSucursal}`,
      );
      throw new ForbiddenException(
        'La sucursal está inactiva. Contacte al administrador.',
      );
    }

    // Verificar estado de la empresa
    this.logger.debug(`Buscando empresa con id: ${branch.idEmpresa}`);
    const empresaResult = await this.companyRepository.query(
      'SELECT estado_empresa, nombre_empresa, ruc_empresa FROM t_empresas WHERE id_empresa = ?',
      [branch.idEmpresa],
    );

    this.logger.debug(`Empresa result: ${JSON.stringify(empresaResult)}`);

    if (!empresaResult || empresaResult.length === 0) {
      this.logger.error(`Empresa no encontrada con id: ${branch.idEmpresa}`);
      throw new UnauthorizedException('Empresa no encontrada');
    }

    this.logger.debug(`Estado empresa: ${empresaResult[0].estado_empresa}`);

    if (empresaResult[0].estado_empresa !== 'aprobada') {
      this.logger.warn(
        `Empresa no aprobada: ${empresaResult[0].estado_empresa}`,
      );
      throw new UnauthorizedException(
        'La empresa no está aprobada. Contacte al administrador.',
      );
    }
    // Generar tokens JWT específicos para sucursales
    this.logger.debug(
      `Generando tokens JWT para sucursal: ${branch.codigoSucursal}`,
    );
    const payload = {
      sub: branch.id,
      codigoSucursal: branch.codigoSucursal,
      idEmpresa: branch.idEmpresa,
      type: 'company', // Tipo de token para diferenciar de usuarios
    };

    this.logger.debug(`Payload: ${JSON.stringify(payload)}`);

    const companyAccessToken = await this.generateCompanyAccessToken(payload);
    const companyRefreshToken = await this.generateCompanyRefreshToken(payload);

    this.logger.debug(`Tokens generados exitosamente`);
    this.logger.log(`Login exitoso para empresa: ${codigoSucursal}`);

    return {
      companyAccessToken,
      companyRefreshToken,
      company: {
        id: branch.id,
        codigoSucursal: branch.codigoSucursal,
        nombreSucursal: branch.nombreSucursal,
        emailSucursal: branch.emailSucursal,
        estadoSucursal: branch.estadoSucursal,
        esMatriz: branch.esMatriz,
        primerCambioPassword: branch.primerCambioPassword,
        empresa: {
          id: branch.idEmpresa,
          nombreEmpresa: empresaResult[0]?.nombre_empresa || '',
          rucEmpresa: empresaResult[0]?.ruc_empresa || '',
        },
      },
      message: 'Inicio de sesión exitoso',
    };
  }

  /**
   * Refrescar access token usando refresh token
   */
  async refreshCompanyToken(companyRefreshToken: string): Promise<{
    companyAccessToken: string;
    message: string;
  }> {
    try {
      const payload = this.jwtService.verify(companyRefreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      // Verificar que sea un token de tipo company
      if (payload.type !== 'company') {
        throw new UnauthorizedException('Token inválido');
      }

      // Verificar que la empresa aún existe y está activa
      const company = await this.companyRepository.findOne({
        where: { id: payload.sub },
      });

      if (!company || company.estadoSucursal !== CompanyStatus.ACTIVE) {
        throw new UnauthorizedException('Empresa no válida');
      }

      // Generar nuevo access token
      const newPayload = {
        sub: payload.sub,
        codigoSucursal: payload.codigoSucursal,
        idEmpresa: payload.idEmpresa,
        type: 'company',
      };

      const companyAccessToken =
        await this.generateCompanyAccessToken(newPayload);

      return {
        companyAccessToken,
        message: 'Token renovado exitosamente',
      };
    } catch (error) {
      this.logger.error(`Error al renovar token: ${error.message}`);
      throw new UnauthorizedException('Token de refresco inválido o expirado');
    }
  }

  /**
   * Validar token de sucursal
   */
  async validateCompanyToken(token: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      if (payload.type !== 'branch') {
        throw new UnauthorizedException('Token inválido');
      }

      return payload;
    } catch (error) {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  /**
   * Generar access token para sucursales
   */
  private async generateCompanyAccessToken(payload: any): Promise<string> {
    return this.jwtService.sign(payload);
  }

  /**
   * Generar refresh token para sucursales
   */
  private async generateCompanyRefreshToken(payload: any): Promise<string> {
    return this.jwtService.sign(payload, {
      expiresIn: '14d',
    });
  }

  /**
   * Obtener horarios de empleados de una sucursal específica
   */
  async getSchedulesBySucursal(idSucursal: string): Promise<any[]> {
    const empleados = await this.companyRepository.query(
      `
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
    `,
      [idSucursal],
    );

    return empleados.map((emp: any) => ({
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
    }));
  }

  // ============================================================
  // ASISTENCIAS
  // ============================================================

  /**
 * Obtiene la lista de empleados con su estado de asistencia del día actual
 * Muestra solo turnos ABIERTOS (para cerrarlos) o permite nueva entrada
 * Soporta múltiples jornadas por día
 */
async getAsistenciasHoy(idSucursal: number) {
  // Query para obtener empleados y su turno ABIERTO (sin salida)
  // Solo mostramos turnos abiertos - los cerrados no bloquean nueva entrada
  const query = `
    SELECT 
      p.id_personal,
      p.codigo_empleado,
      u.nombre_user as nombre,
      u.foto_url_user as foto_url,
      p.cargo,
      p.hora_entrada_programada,
      p.hora_salida_programada,
      a.id_asistencia,
      a.fecha as fecha_asistencia,
      a.hora_entrada_real,
      a.hora_salida_real,
      a.minutos_tardanza,
      a.horas_trabajadas,
      a.estado as estado_asistencia
    FROM t_personal p
    INNER JOIN t_usuarios u ON p.id_usuario = u.id_usuario
    INNER JOIN t_sucursal_personal sp ON sp.id_personal = p.id_personal
    LEFT JOIN t_asistencia a ON a.id_personal = p.id_personal 
      AND a.hora_salida_real IS NULL
    WHERE sp.id_sucursal = ?
      AND sp.estado_asignacion = 'activo'
      AND p.estado_personal = 'activo'
    ORDER BY u.nombre_user
  `;

  const empleados = await this.companyRepository.query(query, [idSucursal]);

  return empleados.map((emp: any) => {
    return {
      id: emp.id_personal,
      codigo: emp.codigo_empleado,
      nombre: emp.nombre,
      foto_url: emp.foto_url,
      cargo: emp.cargo,
      hora_entrada_programada: emp.hora_entrada_programada,
      hora_salida_programada: emp.hora_salida_programada,
      // Solo mostramos asistencia si tiene turno abierto
      asistencia: emp.id_asistencia ? {
        id: emp.id_asistencia,
        hora_entrada: emp.hora_entrada_real,
        hora_salida: emp.hora_salida_real,
        minutos_tardanza: emp.minutos_tardanza,
        horas_trabajadas: emp.horas_trabajadas,
        estado: emp.estado_asistencia,
      } : null,
    };
  });
}  

  /**
   * Marca la entrada de un empleado
   */
  async marcarEntrada(idSucursal: number, idPersonal: number) {
    const hoy = new Date().toISOString().split('T')[0];
    const ahora = new Date();
    const horaActual = ahora.toTimeString().split(' ')[0]; // HH:MM:SS

    // Verificar que el empleado pertenece a la sucursal
    const empleadoCheck = await this.companyRepository.query(`
      SELECT p.id_personal, p.hora_entrada_programada, p.hora_salida_programada, p.minutos_tolerancia
      FROM t_personal p
      INNER JOIN t_sucursal_personal sp ON sp.id_personal = p.id_personal
      WHERE sp.id_sucursal = ? AND p.id_personal = ? AND sp.estado_asignacion = 'activo'
    `, [idSucursal, idPersonal]);

    if (!empleadoCheck.length) {
      throw new ForbiddenException('Empleado no pertenece a esta sucursal');
    }

    const empleado = empleadoCheck[0];

    // Verificar si tiene un turno abierto sin cerrar
    const turnoAbierto = await this.companyRepository.query(`
      SELECT id_asistencia FROM t_asistencia 
      WHERE id_personal = ? AND hora_salida_real IS NULL
    `, [idPersonal]);

    if (turnoAbierto.length > 0) {
      throw new ForbiddenException('Tiene un turno abierto. Debe marcar salida primero.');
    }

    // NOTA: Se permite múltiples jornadas por día - solo se valida que no tenga turno abierto

    // Calcular tardanza
    let minutosTardanza = 0;
    let estado = 'presente';
    
    if (empleado.hora_entrada_programada) {
      const [progH, progM] = empleado.hora_entrada_programada.split(':').map(Number);
      const [actH, actM] = horaActual.split(':').map(Number);
      
      const progMinutos = progH * 60 + progM + (empleado.minutos_tolerancia || 0);
      const actMinutos = actH * 60 + actM;
      
      if (actMinutos > progMinutos) {
        minutosTardanza = actMinutos - progMinutos;
        estado = 'tardanza';
      }
    }

    // Insertar registro
    await this.companyRepository.query(`
      INSERT INTO t_asistencia 
        (id_personal, id_sucursal, fecha, hora_entrada_programada, hora_salida_programada, 
         hora_entrada_real, minutos_tardanza, estado, tipo_evento)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'asistencia')
    `, [
      idPersonal, 
      idSucursal, 
      hoy, 
      empleado.hora_entrada_programada,
      empleado.hora_salida_programada,
      horaActual,
      minutosTardanza,
      estado,
    ]);

    this.logger.log(`Entrada marcada para empleado ${idPersonal} a las ${horaActual}`);

    return {
      message: 'Entrada registrada correctamente',
      hora_entrada: horaActual,
      minutos_tardanza: minutosTardanza,
      estado,
    };
  }

  /**
   * Marca la salida de un empleado
   */
  async marcarSalida(idSucursal: number, idPersonal: number) {
    const ahora = new Date();
    const horaActual = ahora.toTimeString().split(' ')[0];

    // Buscar registro abierto (sin salida) de las últimas 24 horas
    // Esto soporta turnos nocturnos que cruzan medianoche
    const registros = await this.companyRepository.query(`
      SELECT a.id_asistencia, a.fecha, a.hora_entrada_real, a.hora_salida_real
      FROM t_asistencia a
      INNER JOIN t_sucursal_personal sp ON sp.id_personal = a.id_personal
      WHERE a.id_personal = ? 
        AND sp.id_sucursal = ?
        AND a.hora_salida_real IS NULL
        AND a.fecha >= DATE_SUB(CURDATE(), INTERVAL 1 DAY)
      ORDER BY a.fecha DESC, a.hora_entrada_real DESC
      LIMIT 1
    `, [idPersonal, idSucursal]);

    if (!registros.length) {
      throw new ForbiddenException('No existe registro de entrada abierto');
    }

    const registro = registros[0];

    // Calcular horas trabajadas (soportando turnos que cruzan medianoche)
    const [entH, entM] = registro.hora_entrada_real.split(':').map(Number);
    const [salH, salM] = horaActual.split(':').map(Number);
    
    let minutosTrabajados: number;
    
    // Si hora de salida es menor que hora de entrada, cruzó medianoche
    if (salH < entH || (salH === entH && salM < entM)) {
      // Cruzó medianoche: (24h - entrada) + salida
      minutosTrabajados = ((24 * 60) - (entH * 60 + entM)) + (salH * 60 + salM);
    } else {
      // Mismo día
      minutosTrabajados = (salH * 60 + salM) - (entH * 60 + entM);
    }
    
    const horasTrabajadas = (minutosTrabajados / 60).toFixed(2);

    // Actualizar registro
    await this.companyRepository.query(`
      UPDATE t_asistencia 
      SET hora_salida_real = ?, horas_trabajadas = ?
      WHERE id_asistencia = ?
    `, [horaActual, horasTrabajadas, registro.id_asistencia]);

    this.logger.log(`Salida marcada para empleado ${idPersonal} a las ${horaActual}`);

    return {
      message: 'Salida registrada correctamente',
      hora_salida: horaActual,
      horas_trabajadas: parseFloat(horasTrabajadas),
    };
  }
}

