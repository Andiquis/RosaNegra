import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SolicitudesSucursalController } from './solicitudes-sucursal.controller';
import { SolicitudesSucursalService } from './solicitudes-sucursal.service';
import { SolicitudSucursal } from './entities/solicitud-sucursal.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SolicitudSucursal])],
  controllers: [SolicitudesSucursalController],
  providers: [SolicitudesSucursalService],
  exports: [SolicitudesSucursalService],
})
export class SolicitudesSucursalModule {}
