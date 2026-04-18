import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Factura, EstadoFactura } from '../entities/factura.entity';
import { Pago, OrigenPago } from '../entities/pago.entity';
import { DevSimularPagoDto } from '../dto/dev-simular-pago.dto';
import { IniciarPagoDto } from '../dto/iniciar-pago.dto';
import { CulqiWebhookDto } from '../dto/culqi-webhook.dto';
import { BloqueoService } from './bloqueo.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PagosService {
  constructor(
    @InjectRepository(Factura)
    private readonly facturaRepository: Repository<Factura>,
    @InjectRepository(Pago)
    private readonly pagoRepository: Repository<Pago>,
    private readonly bloqueoService: BloqueoService,
    private readonly configService: ConfigService,
  ) {}

  async iniciarPago(dto: IniciarPagoDto) {
    // Integracin con Culqi (nivel backend): preparamos la factura y entregamos
    // al frontend la info necesaria para crear el cargo.
    const { empresaId, sucursalId, monto } = dto;

    if (!empresaId && !sucursalId) {
      throw new Error('Debe enviar empresaId o sucursalId');
    }

    // Se podra enlazar con periodo actual o con una factura especfica
    const factura = this.facturaRepository.create({
      empresa_id: empresaId ?? null,
      sucursal_id: sucursalId ?? null,
      periodo: 'manual',
      monto: (monto ?? 0).toFixed(2),
      estado: EstadoFactura.PENDIENTE,
    });

    await this.facturaRepository.save(factura);

    const culqiPublicKey = this.configService.get<string>('CULQI_PUBLIC_KEY');

    return {
      facturaId: factura.id_factura,
      monto: factura.monto,
      publicKey: culqiPublicKey,
      // El frontend usar esta info para crear el cargo en Culqi
    };
  }

  async registrarPagoReal(facturaId: number, payload: any): Promise<void> {
    const factura = await this.facturaRepository.findOne({
      where: { id_factura: facturaId },
    });
    if (!factura) {
      throw new Error('Factura no encontrada');
    }

    factura.estado = EstadoFactura.PAGADO;
    factura.fecha_pago = new Date();
    await this.facturaRepository.save(factura);

    const pago = this.pagoRepository.create({
      factura_id: factura.id_factura,
      origen_pago: OrigenPago.CULQI,
      datos_json: JSON.stringify(payload),
    });

    await this.pagoRepository.save(pago);

    await this.bloqueoService.desbloquearPorFacturaPagada(factura);
  }

  async simularPago(dto: DevSimularPagoDto): Promise<void> {
    const { empresaId, sucursalId, monto } = dto;

    if (!empresaId && !sucursalId) {
      throw new Error('Debe enviar empresaId o sucursalId');
    }

    let factura: Factura | null = null;

    if (empresaId) {
      factura = await this.facturaRepository.findOne({
        where: {
          empresa_id: empresaId,
          estado: EstadoFactura.PENDIENTE,
        },
        order: { fecha_creacion: 'DESC' },
      });
    } else if (sucursalId) {
      factura = await this.facturaRepository.findOne({
        where: {
          sucursal_id: sucursalId,
          estado: EstadoFactura.PENDIENTE,
        },
        order: { fecha_creacion: 'DESC' },
      });
    }

    if (!factura) {
      throw new Error(
        'No se encontr una factura pendiente para simular el pago',
      );
    }

    // Opcional: validar que monto coincida
    if (monto && parseFloat(factura.monto) !== monto) {
      // podr lanzar error o solo loguear
    }

    factura.estado = EstadoFactura.PAGADO;
    factura.fecha_pago = new Date();
    await this.facturaRepository.save(factura);

    const pago = this.pagoRepository.create({
      factura_id: factura.id_factura,
      origen_pago: OrigenPago.SIMULACION,
      datos_json: JSON.stringify({ empresaId, sucursalId, monto }),
    });

    await this.pagoRepository.save(pago);

    await this.bloqueoService.desbloquearPorFacturaPagada(factura);
  }

  async procesarWebhookCulqi(body: CulqiWebhookDto): Promise<void> {
    // Asumimos que en metadata viene facturaId
    const data = body?.data?.object;
    const facturaId = data?.metadata?.facturaId
      ? Number(data.metadata.facturaId)
      : undefined;

    if (!facturaId) {
      // Sin referencia clara a la factura, dejamos el evento logueado
      return;
    }

    await this.registrarPagoReal(facturaId, body);
  }
}
