import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CicloFacturacion } from '../entities/ciclo-facturacion.entity';
import { FacturacionService } from './facturacion.service';
import { BloqueoService } from './bloqueo.service';
import { EstadoFactura } from '../entities/factura.entity';

@Injectable()
export class CiclosService {
  constructor(
    @InjectRepository(CicloFacturacion)
    private readonly cicloRepository: Repository<CicloFacturacion>,
    private readonly facturacionService: FacturacionService,
    private readonly bloqueoService: BloqueoService,
  ) {}

  private getPeriodoActual(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    return `${year}-${month}`;
  }

  async asegurarCiclo(periodo: string): Promise<CicloFacturacion> {
    let ciclo = await this.cicloRepository.findOne({ where: { periodo } });
    if (!ciclo) {
      const year = parseInt(periodo.split('-')[0], 10);
      const month = parseInt(periodo.split('-')[1], 10);
      const lastDay = new Date(year, month, 0).getDate();
      const fecha_cierre = `${periodo}-${lastDay.toString().padStart(2, '0')}`;
      const fecha_bloqueo = new Date(year, month, 4); // dia 4 del mes siguiente
      const fecha_bloqueo_str = `${fecha_bloqueo.getFullYear()}-${(
        fecha_bloqueo.getMonth() + 1
      )
        .toString()
        .padStart(
          2,
          '0',
        )}-${fecha_bloqueo.getDate().toString().padStart(2, '0')}`;

      ciclo = this.cicloRepository.create({
        periodo,
        fecha_cierre,
        fecha_bloqueo: fecha_bloqueo_str,
      });
      await this.cicloRepository.save(ciclo);
    }
    return ciclo;
  }

  async ejecutarCierreMensual(): Promise<void> {
    const periodo = this.getPeriodoActual();
    await this.asegurarCiclo(periodo);
    await this.facturacionService.generarFacturasDePeriodo(periodo);
  }

  async ejecutarBloqueoPorDeuda(periodo: string): Promise<void> {
    await this.facturacionService.marcarFacturasPendientesComoVencidas(periodo);
    await this.bloqueoService.bloquearEmpresasConFacturasVencidas(periodo);
  }
}
