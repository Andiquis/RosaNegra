import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  ValidationPipe,
  UsePipes,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CompanyService } from './company.service';
import { CompanyLoginDto } from './dto/company-login.dto';
import { CompanyLoginResponseDto } from './dto/company-login-response.dto';
import { CompanyRefreshTokenDto } from './dto/company-refresh-token.dto';
import { CompanyJwtAuthGuard } from './guards/company-jwt-auth.guard';
import { CurrentCompany } from './decorators/current-company.decorator';

@ApiTags('🏢 Company Authentication')
@Controller('company-auth')
export class CompanyController {
  private readonly logger = new Logger(CompanyController.name);

  constructor(private readonly companyService: CompanyService) {}

  /**
   * Endpoint: POST /branch-auth/login
   * Descripción: Inicia sesión como sucursal con código y contraseña
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  @ApiOperation({
    summary: 'Login de Empresa/Sucursal',
    description:
      'Autentica una empresa/sucursal mediante su código único y contraseña. Retorna tokens JWT específicos para empresas (companyAccessToken y companyRefreshToken) que son independientes de los tokens de usuarios.',
  })
  @ApiBody({
    type: CompanyLoginDto,
    description: 'Credenciales de la empresa (código + contraseña)',
    examples: {
      ejemplo1: {
        summary: 'Empresa Lima Centro',
        value: {
          codigoSucursal: 'EMP001',
          password: 'SecurePass123!',
        },
      },
      ejemplo2: {
        summary: 'Empresa Arequipa',
        value: {
          codigoSucursal: 'AQP-001',
          password: 'AqpCompany2024!',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Login exitoso - Retorna tokens y datos de la empresa',
    type: CompanyLoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciales inválidas (código o contraseña incorrectos)',
  })
  @ApiResponse({
    status: 403,
    description: 'Empresa bloqueada, inactiva o no aprobada',
  })
  @ApiResponse({
    status: 429,
    description: 'Demasiados intentos de login - Rate limit excedido',
  })
  async loginCompany(
    @Body() companyLoginDto: CompanyLoginDto,
  ): Promise<CompanyLoginResponseDto> {
    this.logger.log(
      `Solicitud de login para empresa: ${companyLoginDto.codigoSucursal}`,
    );
    return this.companyService.loginCompany(companyLoginDto);
  }

  /**
   * Endpoint: POST /company-auth/refresh
   * Descripción: Renueva el access token usando el refresh token
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  @ApiOperation({
    summary: 'Renovar Access Token de Empresa',
    description:
      'Genera un nuevo companyAccessToken usando el companyRefreshToken. Útil para mantener la sesión activa sin requerir nuevo login.',
  })
  @ApiBody({
    type: CompanyRefreshTokenDto,
    description: 'Refresh token de la empresa',
    examples: {
      ejemplo1: {
        summary: 'Refresh Token',
        value: {
          companyRefreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Token renovado exitosamente',
    schema: {
      properties: {
        companyAccessToken: {
          type: 'string',
          example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        },
        message: {
          type: 'string',
          example: 'Token renovado exitosamente',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Refresh token inválido o expirado',
  })
  async refreshCompanyToken(@Body() dto: CompanyRefreshTokenDto): Promise<{
    companyAccessToken: string;
    message: string;
  }> {
    this.logger.log('Solicitud de refresh token para empresa');
    return this.companyService.refreshCompanyToken(dto.companyRefreshToken);
  }

  /**
   * Endpoint: GET /company-auth/profile
   * Descripción: Obtiene información de la empresa autenticada
   */
  @Get('profile')
  @UseGuards(CompanyJwtAuthGuard)
  @ApiBearerAuth('company-access-token')
  @ApiOperation({
    summary: 'Obtener Perfil de Empresa',
    description:
      'Retorna la información de la empresa actualmente autenticada. Requiere companyAccessToken en el header Authorization.',
  })
  @ApiResponse({
    status: 200,
    description: 'Información de la empresa',
    schema: {
      properties: {
        id: { type: 'string', example: '1' },
        codigoSucursal: { type: 'string', example: 'EMP001' },
        nombreSucursal: { type: 'string', example: 'Empresa Lima Centro' },
        emailSucursal: { type: 'string', example: 'lima@empresa.com' },
        estadoSucursal: { type: 'string', example: 'activa' },
        esMatriz: { type: 'boolean', example: true },
        idEmpresa: { type: 'string', example: '1' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado o token inválido',
  })
  async getCompanyProfile(@CurrentCompany() company: any) {
    this.logger.log(
      `Perfil solicitado para empresa: ${company.codigoSucursal}`,
    );
    return {
      message: 'Perfil de empresa obtenido exitosamente',
      company,
    };
  }

  /**
   * Endpoint: POST /company-auth/logout
   * Descripción: Cierra sesión de la empresa
   */
  @Post('logout')
  @UseGuards(CompanyJwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('company-access-token')
  @ApiOperation({
    summary: 'Cerrar Sesión de Empresa',
    description:
      'Cierra la sesión de la empresa. El cliente debe eliminar los tokens almacenados localmente.',
  })
  @ApiResponse({
    status: 200,
    description: 'Sesión cerrada exitosamente',
    schema: {
      properties: {
        message: { type: 'string', example: 'Sesión cerrada exitosamente' },
      },
    },
  })
  async logoutCompany(@CurrentCompany() company: any) {
    this.logger.log(`Logout de empresa: ${company.codigoSucursal}`);
    return {
      message: 'Sesión cerrada exitosamente',
    };
  }

  /**
   * Endpoint: GET /company-auth/schedules
   * Descripción: Obtiene horarios de empleados de la sucursal en sesión
   */
  @Get('schedules')
  @UseGuards(CompanyJwtAuthGuard)
  @ApiBearerAuth('company-access-token')
  @ApiOperation({
    summary: 'Obtener Horarios de la Sucursal',
    description:
      'Retorna los horarios de todos los empleados asignados a la sucursal autenticada.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de empleados con sus horarios',
  })
  async getSchedules(@CurrentCompany() company: any) {
    this.logger.log(
      `Horarios solicitados para sucursal: ${company.codigoSucursal} (id: ${company.id})`,
    );
    return this.companyService.getSchedulesBySucursal(company.id);
  }

  // ============================================================
  // ASISTENCIAS
  // ============================================================

  @Get('asistencias')
  @UseGuards(CompanyJwtAuthGuard)
  @ApiBearerAuth('company-access-token')
  @ApiOperation({
    summary: 'Obtener Asistencias del Día',
    description:
      'Retorna lista de empleados con su estado de asistencia del día actual.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de empleados con estado de asistencia',
  })
  async getAsistencias(@CurrentCompany() company: any) {
    this.logger.log(
      `Asistencias solicitadas para sucursal: ${company.codigoSucursal}`,
    );
    return this.companyService.getAsistenciasHoy(company.id);
  }

  @Post('asistencias/entrada')
  @UseGuards(CompanyJwtAuthGuard)
  @ApiBearerAuth('company-access-token')
  @ApiOperation({
    summary: 'Marcar Entrada',
    description:
      'Registra la entrada de un empleado con cálculo automático de tardanza.',
  })
  @ApiResponse({ status: 201, description: 'Entrada registrada correctamente' })
  @ApiResponse({
    status: 403,
    description: 'Empleado no válido o ya marcó entrada',
  })
  async marcarEntrada(
    @CurrentCompany() company: any,
    @Body('id_personal') idPersonal: number,
  ) {
    this.logger.log(
      `Marcando entrada para empleado ${idPersonal} en sucursal ${company.codigoSucursal}`,
    );
    return this.companyService.marcarEntrada(company.id, idPersonal);
  }

  @Post('asistencias/salida')
  @UseGuards(CompanyJwtAuthGuard)
  @ApiBearerAuth('company-access-token')
  @ApiOperation({
    summary: 'Marcar Salida',
    description:
      'Registra la salida de un empleado con cálculo automático de horas trabajadas.',
  })
  @ApiResponse({ status: 201, description: 'Salida registrada correctamente' })
  @ApiResponse({
    status: 403,
    description: 'Empleado no válido o no marcó entrada',
  })
  async marcarSalida(
    @CurrentCompany() company: any,
    @Body('id_personal') idPersonal: number,
  ) {
    this.logger.log(
      `Marcando salida para empleado ${idPersonal} en sucursal ${company.codigoSucursal}`,
    );
    return this.companyService.marcarSalida(company.id, idPersonal);
  }
}
