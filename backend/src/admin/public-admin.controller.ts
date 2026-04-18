import { Controller, Get, Param, Res, Req, SetMetadata } from '@nestjs/common';
import type { Response, Request } from 'express';
import { ConfigService } from '@nestjs/config';

/**
 * Controlador público para redirecciones de emails
 * NO tiene el prefijo /api/v1 para que las URLs de los emails sean más limpias
 */
@Controller('admin')
@SetMetadata('skipGlobalPrefix', true)
export class PublicAdminController {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Endpoint público: Redirige al usuario para aprobar una solicitud
   * Si tiene sesión activa → va directo a la página de aprobación
   * Si NO tiene sesión → va al login con parámetros de aprobación
   */
  @Get('approve-link/:token')
  async approveLink(
    @Param('token') token: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:4200',
    );

    console.log(
      '🔗 [PublicAdminController] approve-link llamado con token:',
      token,
    );

    // Verificar si el usuario ya tiene sesión (JWT en cookies o header)
    const jwtToken =
      req.cookies?.['auth_token'] || req.headers.authorization?.split(' ')[1];

    if (jwtToken) {
      console.log(
        '✅ [PublicAdminController] Usuario con sesión, redirigiendo a página de aprobación',
      );
      return res.redirect(`${frontendUrl}/superadmin/approve-request/${token}`);
    } else {
      console.log(
        '🔐 [PublicAdminController] Usuario sin sesión, redirigiendo a login',
      );
      return res.redirect(
        `${frontendUrl}/superadmin-approval-login?action=approve&token=${token}`,
      );
    }
  }

  /**
   * Endpoint público: Redirige al usuario para rechazar una solicitud
   * Similar a approve-link pero para rechazo
   */
  @Get('reject-link/:token')
  async rejectLink(
    @Param('token') token: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:4200',
    );

    console.log(
      '🔗 [PublicAdminController] reject-link llamado con token:',
      token,
    );

    const jwtToken =
      req.cookies?.['auth_token'] || req.headers.authorization?.split(' ')[1];

    if (jwtToken) {
      console.log(
        '✅ [PublicAdminController] Usuario con sesión, redirigiendo a página de rechazo',
      );
      return res.redirect(`${frontendUrl}/superadmin/approve-request/${token}`);
    } else {
      console.log(
        '🔐 [PublicAdminController] Usuario sin sesión, redirigiendo a login',
      );
      return res.redirect(
        `${frontendUrl}/superadmin-approval-login?action=reject&token=${token}`,
      );
    }
  }
}
