import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Factura, EstadoFactura } from '../entities/factura.entity';
import { Empresa } from '../../admin/entities/empresa.entity';
import { Sucursal, EstadoSucursal } from '../../admin/entities/sucursal.entity';
import { CicloFacturacion } from '../entities/ciclo-facturacion.entity';
import {
  EstadoFacturacionResponseDto,
  FacturaResumen,
} from '../dto/estado-facturacion-response.dto';
import type { ConfigType } from '@nestjs/config';
import facturacionConfig from '../../core/config/facturacion.config';

@Injectable()
export class FacturacionService {
  constructor(
    @InjectRepository(Factura)
    private readonly facturaRepository: Repository<Factura>,
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,
    @InjectRepository(Sucursal)
    private readonly sucursalRepository: Repository<Sucursal>,
    @InjectRepository(CicloFacturacion)
    private readonly cicloRepository: Repository<CicloFacturacion>,
    @Inject(facturacionConfig.KEY)
    private readonly config: ConfigType<typeof facturacionConfig>,
  ) {}

  async generarFacturaActivacionEmpresa(empresaId: number): Promise<Factura> {
    const periodoActual = this.getPeriodoActual();

    const factura = this.facturaRepository.create({
      empresa_id: empresaId,
      sucursal_id: null,
      periodo: periodoActual,
      monto: this.config.montoActivacionEmpresa.toFixed(2),
      estado: EstadoFactura.PENDIENTE,
    });

    return this.facturaRepository.save(factura);
  }

  private getPeriodoActual(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    return `${year}-${month}`;
  }

  async generarFacturasDePeriodo(periodo: string): Promise<void> {
    // Genera facturas para sucursales activas
    const sucursalesActivas = await this.sucursalRepository.find({
      where: { estado_sucursal: EstadoSucursal.ACTIVA },
    });

    for (const sucursal of sucursalesActivas) {
      const existe = await this.facturaRepository.findOne({
        where: {
          sucursal_id: sucursal.id_sucursal,
          periodo,
        },
      });

      if (existe) continue;

      const factura = this.facturaRepository.create({
        sucursal_id: sucursal.id_sucursal,
        periodo,
        monto: this.config.montoMensualSucursal.toFixed(2),
        estado: EstadoFactura.PENDIENTE,
      });
      await this.facturaRepository.save(factura);
    }
  }

  async marcarFacturaComoPagada(
    id_factura: number,
    fechaPago: Date = new Date(),
  ): Promise<Factura> {
    const factura = await this.facturaRepository.findOne({
      where: { id_factura },
    });
    if (!factura) {
      throw new Error('Factura no encontrada');
    }
    factura.estado = EstadoFactura.PAGADO;
    factura.fecha_pago = fechaPago;
    return this.facturaRepository.save(factura);
  }

  async marcarFacturasPendientesComoVencidas(periodo: string): Promise<void> {
    await this.facturaRepository.update(
      { periodo, estado: EstadoFactura.PENDIENTE },
      { estado: EstadoFactura.VENCIDO },
    );
  }

  async obtenerEstadoEmpresa(
    empresaId: number,
  ): Promise<EstadoFacturacionResponseDto> {
    try {
      // Use QueryBuilder for better handling of OR conditions with relations
      const facturas = await this.facturaRepository
        .createQueryBuilder('factura')
        .leftJoinAndSelect('factura.sucursal', 'sucursal')
        .leftJoinAndSelect('sucursal.empresa', 'empresa')
        .where('factura.empresa_id = :empresaId', { empresaId })
        .orWhere('sucursal.id_empresa = :empresaId', { empresaId })
        .orderBy('factura.fecha_creacion', 'DESC')
        .getMany();

      const resumen = (estado: EstadoFactura): FacturaResumen[] =>
        facturas
          .filter((f) => f.estado === estado)
          .map((f) => ({
            id_factura: f.id_factura,
            periodo: f.periodo,
            monto: f.monto,
            estado: f.estado,
            fecha_pago: f.fecha_pago,
          }));

      // Safely get ciclo - may not exist
      let cicloActual: CicloFacturacion | null = null;
      try {
        cicloActual = await this.cicloRepository.findOne({
          where: {},
          order: { fecha_cierre: 'DESC' },
        });
      } catch {
        // Table may not exist or be empty - that's OK
        cicloActual = null;
      }

      const tieneVencidas = facturas.some(
        (f) => f.estado === EstadoFactura.VENCIDO,
      );

      return {
        empresaId,
        estadoActual: tieneVencidas ? 'bloqueado' : 'activo',
        fechaLimitePago: cicloActual
          ? new Date(cicloActual.fecha_bloqueo)
          : null,
        facturasPagadas: resumen(EstadoFactura.PAGADO),
        facturasPendientes: resumen(EstadoFactura.PENDIENTE),
        facturasVencidas: resumen(EstadoFactura.VENCIDO),
      };
    } catch (error) {
      console.error('Error en obtenerEstadoEmpresa:', error);
      // Return a safe default response
      return {
        empresaId,
        estadoActual: 'activo',
        fechaLimitePago: null,
        facturasPagadas: [],
        facturasPendientes: [],
        facturasVencidas: [],
      };
    }
  }
}
