import {
  Controller,
  Post,
  Body,
  Ip,
  Headers,
  HttpCode,
  HttpStatus,
  Get,
  Param,
  Res,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Response, Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { AdminService } from './admin.service';
import { RegisterAdminDto } from './dto/register-admin.dto';
import { RegisterAdminResponseDto } from './dto/register-admin-response.dto';
import { VerifyAdminEmailDto } from './dto/verify-admin-email.dto';
import { ApproveAdminDto } from './dto/approve-admin.dto';
import { RejectAdminDto } from './dto/reject-admin.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Paso 1: Registrar solicitud de administrador
   * - Crea usuario inactivo y solicitud pendiente
   * - Envía código de verificación de 6 dígitos al email
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registrar solicitud de administrador',
    description:
      'Crea una nueva solicitud de administrador con usuario inactivo. Se envía un código de verificación de 6 dígitos al email proporcionado. El código expira en 10 minutos.',
  })
  @ApiResponse({
    status: 201,
    description: 'Solicitud creada exitosamente y código enviado',
    type: RegisterAdminResponseDto,
  })
  @ApiResponse({ status: 409, description: 'El email ya está registrado' })
  @ApiResponse({
    status: 500,
    description: 'Error al crear la solicitud o enviar el código',
  })
  async register(
    @Body() registerAdminDto: RegisterAdminDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
  ): Promise<RegisterAdminResponseDto> {
    return this.adminService.registerAdmin(registerAdminDto, ip, userAgent);
  }

  /**
   * Paso 2: Verificar email y notificar a superadmins
   * - Valida el código de 6 dígitos
   * - Marca el email como verificado
   * - Notifica a todos los superadministradores para aprobación
   */
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verificar email y notificar a superadmins',
    description:
      'Verifica el código de 6 dígitos enviado al email. Si es válido, marca el email como verificado y envía notificación de aprobación a todos los superadministradores.',
  })
  @ApiResponse({
    status: 200,
    description: 'Email verificado y superadmins notificados',
  })
  @ApiResponse({
    status: 400,
    description: 'Código inválido o expirado',
  })
  @ApiResponse({
    status: 404,
    description: 'Usuario o solicitud no encontrada',
  })
  async verifyEmail(
    @Body() verifyEmailDto: VerifyAdminEmailDto,
  ): Promise<{ message: string; verified: boolean }> {
    return this.adminService.verifyAdminEmail(verifyEmailDto);
  }

  /**
   * Endpoint público - Link desde email para aprobar
   * Redirige al frontend con los parámetros necesarios
   * Si hay sesión activa de superadmin, va directo a la página de aprobación
   * Si no hay sesión, redirige al login con los parámetros para completar después
   */
  @Get('approve-link/:token')
  @HttpCode(HttpStatus.FOUND)
  @ApiOperation({
    summary: 'Link de aprobación desde email (público)',
    description:
      'Endpoint público que reciben los superadmins en su email. Redirige al frontend con el token. Si hay sesión activa de superadmin, va a la página de aprobación. Si no, redirige al login.',
  })
  @ApiResponse({ status: 302, description: 'Redirige al frontend' })
  @ApiResponse({ status: 404, description: 'Token no encontrado o inválido' })
  async approveLink(
    @Param('token') token: string,
    @Res() res: Response,
    @Req() req: Request,
  ): Promise<void> {
    console.log('🔗 [approveLink] Token recibido:', token);

    // Validar que el token existe
    try {
      await this.adminService.getRequestByToken(token);
      console.log('✅ [approveLink] Token válido');
    } catch (error) {
      console.error('❌ [approveLink] Token inválido:', error.message);
      const frontendUrl = this.configService.get<string>('FRONTEND_URL');
      console.log(
        '🔀 [approveLink] Redirigiendo a error:',
        `${frontendUrl}/error?message=Solicitud no encontrada o inválida`,
      );
      return res.redirect(
        `${frontendUrl}/error?message=Solicitud no encontrada o inválida`,
      );
    }

    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    console.log('🌐 [approveLink] Frontend URL:', frontendUrl);

    // Verificar si hay un token JWT en las cookies o headers
    const jwtToken =
      req.cookies?.['auth_token'] || req.headers.authorization?.split(' ')[1];

    console.log(
      '🔐 [approveLink] JWT Token encontrado:',
      jwtToken ? 'SÍ' : 'NO',
    );

    if (jwtToken) {
      // Hay sesión, redirigir directamente a la página de aprobación
      const redirectUrl = `${frontendUrl}/dashboard/approve-request/${token}`;
      console.log(
        '🔀 [approveLink] Redirigiendo a aprobación (con sesión):',
        redirectUrl,
      );
      return res.redirect(redirectUrl);
    } else {
      // No hay sesión, redirigir al login principal con parámetros
      const redirectUrl = `${frontendUrl}/login?action=approve&token=${token}`;
      console.log(
        '🔀 [approveLink] Redirigiendo a login principal (sin sesión):',
        redirectUrl,
      );
      return res.redirect(redirectUrl);
    }
  }

  /**
   * Endpoint público - Link desde email para rechazar
   * Similar a approve-link pero para rechazo
   */
  @Get('reject-link/:token')
  @HttpCode(HttpStatus.FOUND)
  @ApiOperation({
    summary: 'Link de rechazo desde email (público)',
    description:
      'Endpoint público que reciben los superadmins en su email. Redirige al frontend con el token para rechazar la solicitud.',
  })
  @ApiResponse({ status: 302, description: 'Redirige al frontend' })
  @ApiResponse({ status: 404, description: 'Token no encontrado o inválido' })
  async rejectLink(
    @Param('token') token: string,
    @Res() res: Response,
    @Req() req: Request,
  ): Promise<void> {
    console.log('🔗 [rejectLink] Token recibido:', token);

    // Validar que el token existe
    try {
      await this.adminService.getRequestByToken(token);
      console.log('✅ [rejectLink] Token válido');
    } catch (error) {
      console.error('❌ [rejectLink] Token inválido:', error.message);
      const frontendUrl = this.configService.get<string>('FRONTEND_URL');
      console.log(
        '🔀 [rejectLink] Redirigiendo a error:',
        `${frontendUrl}/error?message=Solicitud no encontrada o inválida`,
      );
      return res.redirect(
        `${frontendUrl}/error?message=Solicitud no encontrada o inválida`,
      );
    }

    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    console.log('🌐 [rejectLink] Frontend URL:', frontendUrl);

    // Verificar si hay un token JWT en las cookies o headers
    const jwtToken =
      req.cookies?.['auth_token'] || req.headers.authorization?.split(' ')[1];

    console.log(
      '🔐 [rejectLink] JWT Token encontrado:',
      jwtToken ? 'SÍ' : 'NO',
    );

    if (jwtToken) {
      // Hay sesión, redirigir directamente a la página de rechazo
      const redirectUrl = `${frontendUrl}/dashboard/approve-request/${token}`;
      console.log(
        '🔀 [rejectLink] Redirigiendo a rechazo (con sesión):',
        redirectUrl,
      );
      return res.redirect(redirectUrl);
    } else {
      // No hay sesión, redirigir al login principal con parámetros
      const redirectUrl = `${frontendUrl}/login?action=reject&token=${token}`;
      console.log(
        '🔀 [rejectLink] Redirigiendo a login principal (sin sesión):',
        redirectUrl,
      );
      return res.redirect(redirectUrl);
    }
  }

  /**
   * Endpoint protegido - Aprobar solicitud
   * Requiere autenticación y rol de superadmin
   */
  @Post('approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Aprobar solicitud de administrador',
    description:
      'Endpoint protegido para que superadmins aprueben solicitudes. Requiere autenticación con rol superadmin.',
  })
  @ApiResponse({ status: 200, description: 'Solicitud aprobada exitosamente' })
  @ApiResponse({
    status: 400,
    description: 'Solicitud ya procesada o expirada',
  })
  @ApiResponse({ status: 403, description: 'Sin permisos de superadmin' })
  @ApiResponse({ status: 404, description: 'Solicitud no encontrada' })
  async approve(
    @Body() approveDto: ApproveAdminDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    const superadminId = req.user.id;
    return this.adminService.approveRequest(approveDto.token, superadminId);
  }

  /**
   * Endpoint protegido - Rechazar solicitud
   * Requiere autenticación y rol de superadmin
   */
  @Post('reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rechazar solicitud de administrador',
    description:
      'Endpoint protegido para que superadmins rechacen solicitudes. Requiere autenticación con rol superadmin.',
  })
  @ApiResponse({ status: 200, description: 'Solicitud rechazada exitosamente' })
  @ApiResponse({
    status: 400,
    description: 'Solicitud ya procesada o expirada',
  })
  @ApiResponse({ status: 403, description: 'Sin permisos de superadmin' })
  @ApiResponse({ status: 404, description: 'Solicitud no encontrada' })
  async reject(
    @Body() rejectDto: RejectAdminDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    const superadminId = req.user.id;
    return this.adminService.rejectRequest(
      rejectDto.token,
      superadminId,
      rejectDto.motivoRechazo,
    );
  }

  /**
   * Reenviar notificación de solicitud pendiente a superadmins
   * Endpoint público para que el admin solicitante pueda recordar su solicitud
   */
  @Post('resend-approval-request')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reenviar notificación de solicitud',
    description:
      'Reenvía el email de aprobación a todos los superadmins. Solo funciona si la solicitud está pendiente.',
  })
  @ApiResponse({
    status: 200,
    description: 'Notificación reenviada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'No hay solicitud pendiente para este email',
  })
  @ApiResponse({ status: 400, description: 'Solicitud ya fue procesada' })
  async resendApprovalRequest(
    @Body() body: { email: string },
  ): Promise<{ message: string }> {
    return this.adminService.resendApprovalRequest(body.email);
  }

  /**
   * Obtener información de una solicitud por token
   * Endpoint protegido para superadmins
   */
  @Get('request/:token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Obtener información de solicitud',
    description:
      'Obtiene los detalles de una solicitud de administrador para mostrar en la interfaz de aprobación.',
  })
  @ApiResponse({
    status: 200,
    description: 'Información de la solicitud obtenida',
  })
  @ApiResponse({ status: 403, description: 'Sin permisos de superadmin' })
  @ApiResponse({ status: 404, description: 'Solicitud no encontrada' })
  async getRequest(@Param('token') token: string): Promise<any> {
    const solicitud = await this.adminService.getRequestByToken(token);

    // Devolver solo la información necesaria, sin exponer datos sensibles
    return {
      id: solicitud.id,
      estado: solicitud.estado,
      fechaSolicitud: solicitud.fechaSolicitud,
      mensajeSolicitante: solicitud.mensajeSolicitante,
      usuario: {
        nombre: solicitud.usuario.nombre,
        email: solicitud.usuario.email,
        telefono: solicitud.usuario.telefono,
        fotoUrl: solicitud.usuario.fotoUrl,
      },
    };
  }
}
