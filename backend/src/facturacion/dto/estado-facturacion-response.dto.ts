import { EstadoFactura } from '../entities/factura.entity';

export interface FacturaResumen {
  id_factura: number;
  periodo: string;
  monto: string;
  estado: EstadoFactura;
  fecha_pago: Date | null;
}

export class EstadoFacturacionResponseDto {
  empresaId: number;
  estadoActual: 'activo' | 'bloqueado';
  fechaLimitePago: Date | null;
  facturasPagadas: FacturaResumen[];
  facturasPendientes: FacturaResumen[];
  facturasVencidas: FacturaResumen[];
}
