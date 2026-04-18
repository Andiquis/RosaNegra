import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { SolicitudesSucursalService } from './solicitudes-sucursal.service';
import { CrearSolicitudSucursalDto } from './dto/crear-solicitud-sucursal.dto';
import { AprobarSolicitudDto } from './dto/aprobar-solicitud.dto';
import { RechazarSolicitudDto } from './dto/rechazar-solicitud.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { EstadoSolicitud } from './entities/solicitud-sucursal.entity';

@ApiTags('Solicitudes de Sucursal')
@Controller('solicitudes-sucursal')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('access-token')
export class SolicitudesSucursalController {
  constructor(
    private readonly solicitudesService: SolicitudesSucursalService,
  ) {}

  /**
   * Endpoint: POST /solicitudes-sucursal
   * Descripción: Usuario crea solicitud para unirse a una sucursal
   * Acceso: USUARIO
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: '(USUARIO) Crear solicitud para unirse a una sucursal',
    description:
      '🔹 **Acceso:** Usuario autenticado\n\n' +
      'Permite al usuario autenticado solicitar unirse a una sucursal mediante su código único. ' +
      'La solicitud queda en estado pendiente hasta que un administrador la apruebe o rechace. ' +
      'El usuario puede incluir un mensaje opcional explicando su interés.',
  })
  @ApiResponse({
    status: 201,
    description:
      'Solicitud creada exitosamente. Retorna los datos de la solicitud creada.',
    schema: {
      example: {
        id_solicitud: 1,
        id_usuario: 25,
        codigo_sucursal: 'SUC-001',
        id_sucursal: 3,
        estado: 'pendiente',
        mensaje_usuario: 'Me gustaría formar parte del equipo de ventas',
        fecha_solicitud: '2025-01-17T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos o malformados',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 404,
    description: 'Código de sucursal no encontrado o sucursal inactiva',
  })
  @ApiResponse({
    status: 409,
    description:
      'Ya existe una solicitud pendiente para esta sucursal o el usuario ya forma parte del personal',
  })
  async crearSolicitud(
    @CurrentUser() user: any,
    @Body(ValidationPipe) dto: CrearSolicitudSucursalDto,
  ) {
    return await this.solicitudesService.crearSolicitud(user.id_usuario, dto);
  }

  /**
   * Endpoint: GET /solicitudes-sucursal/mis-solicitudes
   * Descripción: Usuario obtiene sus propias solicitudes
   * Acceso: USUARIO
   */
  @Get('mis-solicitudes')
  @ApiOperation({
    summary: '(USUARIO) Obtener mis solicitudes',
    description:
      '🔹 **Acceso:** Usuario autenticado\n\n' +
      'Permite al usuario autenticado consultar todas sus solicitudes de unión a sucursales. ' +
      'Incluye solicitudes en todos los estados: pendientes, aprobadas y rechazadas. ' +
      'Retorna información detallada de cada solicitud.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de solicitudes del usuario con información completa',
    schema: {
      example: [
        {
          id_solicitud: 1,
          codigo_sucursal: 'SUC-001',
          id_sucursal: 3,
          estado: 'pendiente',
          mensaje_usuario: 'Me gustaría formar parte del equipo',
          motivo_rechazo: null,
          fecha_solicitud: '2025-01-17T10:30:00.000Z',
          fecha_respuesta: null,
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  async obtenerMisSolicitudes(@CurrentUser() user: any) {
    return await this.solicitudesService.obtenerSolicitudesPorUsuario(
      user.id_usuario,
    );
  }

  /**
   * Endpoint: GET /solicitudes-sucursal/admin/todas
   * Descripción: Admin obtiene todas las solicitudes del sistema
   * Acceso: ADMIN DE SISTEMA
   */
  @Get('admin/todas')
  @ApiOperation({
    summary: '(ADMIN SISTEMA) Obtener todas las solicitudes del sistema',
    description:
      '🔸 **Acceso:** Administrador de sistema\n\n' +
      'Permite al administrador obtener todas las solicitudes de todas las sucursales del sistema. ' +
      'Incluye información completa de cada solicitud: usuario, sucursal, estado y fechas. ' +
      'Opcionalmente se puede filtrar por estado (pendiente, aprobada, rechazada).',
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: EstadoSolicitud,
    description: 'Filtrar por estado de solicitud',
    example: 'pendiente',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de todas las solicitudes con información completa',
    schema: {
      example: [
        {
          id_solicitud: 1,
          estado: 'pendiente',
          fecha_solicitud: '2025-01-17T10:30:00.000Z',
          usuario: {
            id_usuario: 25,
            nombres: 'Juan',
            apellidos: 'Pérez',
            email: 'juan@example.com',
          },
          sucursal: {
            id_sucursal: 3,
            nombre: 'Sucursal Centro',
            codigo_sucursal: 'SUC-001',
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description: 'No autorizado. Solo administradores pueden acceder',
  })
  async obtenerTodasSolicitudes(@Query('estado') estado?: EstadoSolicitud) {
    return await this.solicitudesService.obtenerTodasSolicitudes(estado);
  }

  /**
   * Endpoint: POST /solicitudes-sucursal/:id/cancelar
   * Descripción: Usuario cancela su propia solicitud pendiente
   * Acceso: USUARIO
   */
  @Post(':id/cancelar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '(USUARIO) Cancelar solicitud propia',
    description:
      '🔹 **Acceso:** Usuario autenticado (propietario de la solicitud)\n\n' +
      'Permite al usuario cancelar una de sus solicitudes pendientes. ' +
      'Solo se pueden cancelar solicitudes que estén en estado "pendiente". ' +
      'El usuario solo puede cancelar sus propias solicitudes.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID único de la solicitud a cancelar',
    type: 'number',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Solicitud cancelada exitosamente',
    schema: {
      example: {
        message: 'Solicitud cancelada exitosamente',
        id_solicitud: 1,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'La solicitud no está en estado pendiente y no puede ser cancelada',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description:
      'No tienes permiso para cancelar esta solicitud. Solo puedes cancelar tus propias solicitudes',
  })
  @ApiResponse({
    status: 404,
    description: 'Solicitud no encontrada',
  })
  async cancelarSolicitud(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return await this.solicitudesService.cancelarSolicitud(id, user.id_usuario);
  }

  /**
   * Endpoint: GET /solicitudes-sucursal/sucursal/:id_sucursal
   * Descripción: Admin obtiene solicitudes de su sucursal
   * Acceso: ADMIN DE SUCURSAL
   */
  @Get('sucursal/:id_sucursal')
  @ApiOperation({
    summary: '(ADMIN SUCURSAL) Obtener solicitudes de una sucursal específica',
    description:
      '🔸 **Acceso:** Administrador de sucursal\n\n' +
      'Permite al administrador obtener todas las solicitudes asociadas a una sucursal específica. ' +
      'Retorna información completa del usuario solicitante y el estado de cada solicitud. ' +
      'Opcionalmente se puede filtrar por estado.',
  })
  @ApiParam({
    name: 'id_sucursal',
    description: 'ID único de la sucursal',
    type: 'number',
    example: 3,
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: EstadoSolicitud,
    description: 'Filtrar solicitudes por estado',
    example: 'pendiente',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de solicitudes de la sucursal con información completa',
    schema: {
      example: [
        {
          id_solicitud: 1,
          estado: 'pendiente',
          mensaje_usuario: 'Me gustaría formar parte del equipo',
          fecha_solicitud: '2025-01-17T10:30:00.000Z',
          usuario: {
            id_usuario: 25,
            nombres: 'Juan',
            apellidos: 'Pérez',
            email: 'juan@example.com',
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description:
      'No autorizado. Solo administradores de la sucursal pueden acceder',
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  async obtenerSolicitudesSucursal(
    @Param('id_sucursal', ParseIntPipe) id_sucursal: number,
    @Query('estado') estado?: EstadoSolicitud,
  ) {
    return await this.solicitudesService.obtenerSolicitudesPorSucursal(
      id_sucursal,
      estado,
    );
  }

  /**
   * Endpoint: GET /solicitudes-sucursal/empresa/:id_empresa
   * Descripción: Admin obtiene solicitudes de todas las sucursales de su empresa
   * Acceso: ADMIN DE EMPRESA
   */
  @Get('empresa/:id_empresa')
  @ApiOperation({
    summary:
      '(ADMIN EMPRESA) Obtener solicitudes de todas las sucursales de una empresa',
    description:
      '🔸 **Acceso:** Administrador de empresa\n\n' +
      'Permite al administrador de empresa obtener todas las solicitudes de todas las sucursales bajo su gestión. ' +
      'Útil para tener una visión consolidada de las solicitudes a nivel empresarial. ' +
      'Opcionalmente se puede filtrar por estado.',
  })
  @ApiParam({
    name: 'id_empresa',
    description: 'ID único de la empresa',
    type: 'number',
    example: 1,
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: EstadoSolicitud,
    description: 'Filtrar solicitudes por estado',
    example: 'pendiente',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de solicitudes de todas las sucursales de la empresa',
    schema: {
      example: [
        {
          id_solicitud: 1,
          estado: 'pendiente',
          fecha_solicitud: '2025-01-17T10:30:00.000Z',
          usuario: {
            id_usuario: 25,
            nombres: 'Juan',
            apellidos: 'Pérez',
          },
          sucursal: {
            id_sucursal: 3,
            nombre: 'Sucursal Centro',
            codigo_sucursal: 'SUC-001',
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description:
      'No autorizado. Solo administradores de la empresa pueden acceder',
  })
  @ApiResponse({
    status: 404,
    description: 'Empresa no encontrada',
  })
  async obtenerSolicitudesEmpresa(
    @Param('id_empresa', ParseIntPipe) id_empresa: number,
    @Query('estado') estado?: EstadoSolicitud,
  ) {
    return await this.solicitudesService.obtenerSolicitudesPorEmpresa(
      id_empresa,
      estado,
    );
  }

  /**
   * Endpoint: GET /solicitudes-sucursal/:id
   * Descripción: Obtener detalle de una solicitud
   * Acceso: USUARIO / ADMIN
   */
  @Get(':id')
  @ApiOperation({
    summary:
      '(USUARIO/ADMIN) Obtener detalle completo de una solicitud específica',
    description:
      '🔹 **Acceso:** Usuario (propias solicitudes) o Administrador (solicitudes de su sucursal/empresa)\n\n' +
      'Permite consultar toda la información detallada de una solicitud específica. ' +
      'Incluye datos del usuario solicitante, sucursal, estado, fechas y motivos de rechazo si aplica. ' +
      'Útil para revisar una solicitud antes de aprobarla o rechazarla.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID único de la solicitud',
    type: 'number',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalle completo de la solicitud',
    schema: {
      example: {
        id_solicitud: 1,
        id_usuario: 25,
        codigo_sucursal: 'SUC-001',
        id_sucursal: 3,
        estado: 'pendiente',
        mensaje_usuario: 'Me gustaría formar parte del equipo',
        motivo_rechazo: null,
        fecha_solicitud: '2025-01-17T10:30:00.000Z',
        fecha_respuesta: null,
        respondido_por: null,
        usuario: {
          id_usuario: 25,
          nombres: 'Juan',
          apellidos: 'Pérez',
          email: 'juan@example.com',
        },
        sucursal: {
          id_sucursal: 3,
          nombre: 'Sucursal Centro',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description: 'No autorizado para ver esta solicitud',
  })
  @ApiResponse({
    status: 404,
    description: 'Solicitud no encontrada',
  })
  async obtenerDetalleSolicitud(@Param('id', ParseIntPipe) id: number) {
    return await this.solicitudesService.obtenerDetalleSolicitud(id);
  }

  /**
   * Endpoint: POST /solicitudes-sucursal/:id/aprobar
   * Descripción: Admin aprueba una solicitud y crea el personal
   * Acceso: ADMIN DE SUCURSAL
   */
  @Post(':id/aprobar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '(ADMIN SUCURSAL) Aprobar solicitud y crear registro de personal',
    description:
      '🔸 **Acceso:** Administrador de sucursal\n\n' +
      'Permite al administrador aprobar una solicitud pendiente. ' +
      'Al aprobar, se crea automáticamente el registro de personal con los datos proporcionados (cargo, departamento, salario, etc.). ' +
      'La solicitud cambia a estado "aprobada" y el usuario queda vinculado a la sucursal. ' +
      'Requiere permisos de administrador de la sucursal correspondiente.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID único de la solicitud a aprobar',
    type: 'number',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description:
      'Solicitud aprobada y registro de personal creado exitosamente',
    schema: {
      example: {
        message: 'Solicitud aprobada exitosamente',
        solicitud: {
          id_solicitud: 1,
          estado: 'aprobada',
          fecha_respuesta: '2025-01-17T14:30:00.000Z',
        },
        personal: {
          id_personal: 10,
          cargo: 'Vendedor',
          departamento: 'Ventas',
          salario: 1500.0,
          id_usuario: 25,
          id_sucursal: 3,
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'La solicitud ya fue procesada o datos de entrada inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description:
      'No tienes permisos para aprobar esta solicitud. Solo administradores de la sucursal pueden aprobar',
  })
  @ApiResponse({
    status: 404,
    description: 'Solicitud no encontrada',
  })
  async aprobarSolicitud(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
    @Body(ValidationPipe) dto: AprobarSolicitudDto,
  ) {
    return await this.solicitudesService.aprobarSolicitud(
      id,
      user.id_usuario,
      dto,
    );
  }

  /**
   * Endpoint: POST /solicitudes-sucursal/:id/rechazar
   * Descripción: Admin rechaza una solicitud
   * Acceso: ADMIN DE SUCURSAL
   */
  @Post(':id/rechazar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '(ADMIN SUCURSAL) Rechazar solicitud con motivo',
    description:
      '🔸 **Acceso:** Administrador de sucursal\n\n' +
      'Permite al administrador rechazar una solicitud pendiente proporcionando un motivo. ' +
      'La solicitud cambia a estado "rechazada" y se registra el motivo del rechazo. ' +
      'El usuario puede ver el motivo del rechazo al consultar sus solicitudes. ' +
      'Requiere permisos de administrador de la sucursal correspondiente.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID único de la solicitud a rechazar',
    type: 'number',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Solicitud rechazada exitosamente',
    schema: {
      example: {
        message: 'Solicitud rechazada',
        solicitud: {
          id_solicitud: 1,
          estado: 'rechazada',
          motivo_rechazo: 'No cumple con los requisitos mínimos para el puesto',
          fecha_respuesta: '2025-01-17T14:30:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'La solicitud ya fue procesada o el motivo de rechazo no fue proporcionado',
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description:
      'No tienes permisos para rechazar esta solicitud. Solo administradores de la sucursal pueden rechazar',
  })
  @ApiResponse({
    status: 404,
    description: 'Solicitud no encontrada',
  })
  async rechazarSolicitud(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
    @Body(ValidationPipe) dto: RechazarSolicitudDto,
  ) {
    return await this.solicitudesService.rechazarSolicitud(
      id,
      user.id_usuario,
      dto,
    );
  }

  /**
   * Endpoint: GET /solicitudes-sucursal/estadisticas/sucursal/:id_sucursal
   * Descripción: Obtener estadísticas de solicitudes de una sucursal
   * Acceso: ADMIN DE SUCURSAL
   */
  @Get('estadisticas/sucursal/:id_sucursal')
  @ApiOperation({
    summary:
      '(ADMIN SUCURSAL) Obtener estadísticas de solicitudes por sucursal',
    description:
      '🔸 **Acceso:** Administrador de sucursal\n\n' +
      'Proporciona un resumen estadístico de las solicitudes de una sucursal específica. ' +
      'Incluye contadores de solicitudes por estado (pendientes, aprobadas, rechazadas). ' +
      'Útil para dashboards y reportes administrativos.',
  })
  @ApiParam({
    name: 'id_sucursal',
    description: 'ID único de la sucursal',
    type: 'number',
    example: 3,
  })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas de solicitudes de la sucursal',
    schema: {
      example: {
        id_sucursal: 3,
        nombre_sucursal: 'Sucursal Centro',
        total_solicitudes: 15,
        pendientes: 5,
        aprobadas: 8,
        rechazadas: 2,
        ultima_solicitud: '2025-01-17T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description:
      'No autorizado. Solo administradores de la sucursal pueden acceder',
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  async obtenerEstadisticasSucursal(
    @Param('id_sucursal', ParseIntPipe) id_sucursal: number,
  ) {
    return await this.solicitudesService.obtenerEstadisticasSucursal(
      id_sucursal,
    );
  }

  /**
   * Endpoint: GET /solicitudes-sucursal/estadisticas/empresa/:id_empresa
   * Descripción: Obtener estadísticas de solicitudes de toda una empresa
   * Acceso: ADMIN DE EMPRESA
   */
  @Get('estadisticas/empresa/:id_empresa')
  @ApiOperation({
    summary: '(ADMIN EMPRESA) Obtener estadísticas de solicitudes por empresa',
    description:
      '🔸 **Acceso:** Administrador de empresa\n\n' +
      'Proporciona un resumen estadístico consolidado de todas las solicitudes de todas las sucursales de la empresa. ' +
      'Incluye contadores totales por estado y puede desglosar información por sucursal. ' +
      'Ideal para reportes ejecutivos y análisis a nivel empresarial.',
  })
  @ApiParam({
    name: 'id_empresa',
    description: 'ID único de la empresa',
    type: 'number',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas consolidadas de solicitudes de la empresa',
    schema: {
      example: {
        id_empresa: 1,
        nombre_empresa: 'Empresa XYZ',
        total_solicitudes: 45,
        pendientes: 12,
        aprobadas: 28,
        rechazadas: 5,
        sucursales: [
          {
            id_sucursal: 3,
            nombre: 'Sucursal Centro',
            total: 15,
            pendientes: 5,
            aprobadas: 8,
            rechazadas: 2,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
  })
  @ApiResponse({
    status: 403,
    description:
      'No autorizado. Solo administradores de la empresa pueden acceder',
  })
  @ApiResponse({
    status: 404,
    description: 'Empresa no encontrada',
  })
  async obtenerEstadisticasEmpresa(
    @Param('id_empresa', ParseIntPipe) id_empresa: number,
  ) {
    return await this.solicitudesService.obtenerEstadisticasEmpresa(id_empresa);
  }
}
