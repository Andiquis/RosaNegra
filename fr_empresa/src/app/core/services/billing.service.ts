import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FacturaResumen {
  id_factura: number;
  periodo: string;
  monto: string;
  estado: 'pendiente' | 'pagado' | 'vencido';
  fecha_pago: string | null;
}

export interface EstadoFacturacionResponse {
  empresaId: number;
  estadoActual: 'activo' | 'bloqueado';
  fechaLimitePago: string | null;
  facturasPagadas: FacturaResumen[];
  facturasPendientes: FacturaResumen[];
  facturasVencidas: FacturaResumen[];
}

export interface IniciarPagoResponse {
  facturaId: number;
  monto: string;
  publicKey?: string;
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  obtenerEstado(empresaId: number): Observable<EstadoFacturacionResponse> {
    return this.http.get<EstadoFacturacionResponse>(
      `${this.baseUrl}/facturacion/estado/${empresaId}`
    );
  }

  iniciarPago(
    empresaId?: number,
    sucursalId?: number,
    monto?: number
  ): Observable<IniciarPagoResponse> {
    return this.http.post<IniciarPagoResponse>(`${this.baseUrl}/pagos/iniciar`, {
      empresaId,
      sucursalId,
      monto,
    });
  }

  simularPago(
    empresaId?: number,
    sucursalId?: number,
    monto?: number
  ): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(`${this.baseUrl}/dev/simular-pago`, {
      empresaId,
      sucursalId,
      monto,
    });
  }
}
