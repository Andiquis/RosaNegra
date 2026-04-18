import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { FacturacionService } from './services/facturacion.service';
import { PagosService } from './services/pagos.service';
import { DevSimularPagoDto } from './dto/dev-simular-pago.dto';
import { IniciarPagoDto } from './dto/iniciar-pago.dto';
import { CulqiWebhookDto } from './dto/culqi-webhook.dto';
import { Public } from '../auth/decorators/public.decorator';

@Controller()
export class FacturacionController {
  constructor(
    private readonly facturacionService: FacturacionService,
    private readonly pagosService: PagosService,
  ) {}

  @Get('facturacion/estado/:empresaId')
  async obtenerEstado(@Param('empresaId') empresaId: string) {
    return this.facturacionService.obtenerEstadoEmpresa(Number(empresaId));
  }

  @Post('dev/simular-pago')
  async simularPago(@Body() dto: DevSimularPagoDto) {
    await this.pagosService.simularPago(dto);
    return { ok: true };
  }

  @Post('pagos/iniciar')
  async iniciarPago(@Body() dto: IniciarPagoDto) {
    return this.pagosService.iniciarPago(dto);
  }

  @Public()
  @Post('pagos/webhook/culqi')
  async webhookCulqi(@Body() body: CulqiWebhookDto) {
    await this.pagosService.procesarWebhookCulqi(body);
    return { received: true };
  }
}
