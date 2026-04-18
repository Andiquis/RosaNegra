import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import facturacionConfig from '../core/config/facturacion.config';
import { Factura } from './entities/factura.entity';
import { Pago } from './entities/pago.entity';
import { CicloFacturacion } from './entities/ciclo-facturacion.entity';
import { Empresa } from '../admin/entities/empresa.entity';
import { Sucursal } from '../admin/entities/sucursal.entity';
import { FacturacionService } from './services/facturacion.service';
import { PagosService } from './services/pagos.service';
import { CiclosService } from './services/ciclos.service';
import { BloqueoService } from './services/bloqueo.service';
import { FacturacionController } from './facturacion.controller';
import { FacturacionCronService } from './facturacion-cron.service';

@Module({
  imports: [
    ConfigModule.forFeature(facturacionConfig),
    TypeOrmModule.forFeature([
      Factura,
      Pago,
      CicloFacturacion,
      Empresa,
      Sucursal,
    ]),
  ],
  controllers: [FacturacionController],
  providers: [
    FacturacionService,
    PagosService,
    CiclosService,
    BloqueoService,
    FacturacionCronService,
  ],
  exports: [FacturacionService, PagosService, CiclosService, BloqueoService],
})
export class FacturacionModule {}
