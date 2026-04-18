import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CiclosService } from './services/ciclos.service';

@Injectable()
export class FacturacionCronService {
  private readonly logger = new Logger(FacturacionCronService.name);

  constructor(private readonly ciclosService: CiclosService) {}

  // Cierre mensual: último día del mes a las 23:50
  // Nota: Se ejecuta diariamente y verifica si es el último día del mes
  @Cron('0 50 23 * * *')
  async handleCierreMensual() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Verificar si mañana es el día 1 (hoy es el último día del mes)
    if (tomorrow.getDate() === 1) {
      this.logger.log('Ejecutando cierre mensual de facturación');
      await this.ciclosService.ejecutarCierreMensual();
    }
  }

  // Bloqueo por deuda: día 4 de cada mes a las 09:00
  @Cron('0 0 9 4 * *')
  async handleBloqueoPorDeuda() {
    this.logger.log('Ejecutando bloqueo por deuda de facturación');

    const now = new Date();
    const year =
      now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    const month = now.getMonth() === 0 ? 12 : now.getMonth(); // mes anterior (1-12)
    const periodoAnterior = `${year}-${month.toString().padStart(2, '0')}`;

    await this.ciclosService.ejecutarBloqueoPorDeuda(periodoAnterior);
  }
}
