import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface EmpleadoPago {
  id: number;
  codigo: string;
  nombre: string;
  foto_url: string | null;
  cargo: string;
  sucursal: string;
  salarioBase: string;
  moneda: string;
  valorDia: string;
  valorHora: string;
  // Asistencia real
  diasLaborablesEsperados: number;
  diasTrabajados: number;
  diasNoTrabajados: number;
  horasTrabajadas: string;
  // Pago por horas
  pagoBaseHoras: string;
  // Tardanzas
  minutosTardanza: number;
  descuentoTardanza: string;
  // Horas extra
  horasExtra: string;
  pagoHorasExtra: string;
  // Totales
  totalDescuentos: string;
  totalPagar: string;
}

interface ReglasEmpresa {
  toleranciaMinutos: number;
  deduccionTardanza: number;
  horasExtraPermitidas: number;
  porcentajeHoraExtra: number;
}

interface ReportePagos {
  periodo: {
    mes: number;
    anio: number;
    nombreMes: string;
    fechaInicio: string;
    fechaFin: string;
    diasLaborablesEsperados: number;
  };
  reglas: ReglasEmpresa;
  resumen: {
    totalEmpleados: number;
    totalSalarioBase: string;
    totalPagoHoras: string;
    totalDescuentos: string;
    totalHorasExtra: string;
    totalPlanilla: string;
    moneda: string;
  };
  empleados: EmpleadoPago[];
}

@Component({
  selector: 'app-payroll-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payroll-report.component.html',
  styleUrls: ['./payroll-report.component.scss'],
})
export class PayrollReportComponent implements OnInit {
  reporte: ReportePagos | null = null;
  loading = false;
  error = '';

  // Filtros
  mes: number;
  anio: number;
  meses = [
    { id: 1, nombre: 'Enero' }, { id: 2, nombre: 'Febrero' },
    { id: 3, nombre: 'Marzo' }, { id: 4, nombre: 'Abril' },
    { id: 5, nombre: 'Mayo' }, { id: 6, nombre: 'Junio' },
    { id: 7, nombre: 'Julio' }, { id: 8, nombre: 'Agosto' },
    { id: 9, nombre: 'Septiembre' }, { id: 10, nombre: 'Octubre' },
    { id: 11, nombre: 'Noviembre' }, { id: 12, nombre: 'Diciembre' },
  ];
  anios: number[] = [];

  constructor(private http: HttpClient) {
    const hoy = new Date();
    this.mes = hoy.getMonth() + 1;
    this.anio = hoy.getFullYear();
    for (let i = hoy.getFullYear() - 2; i <= hoy.getFullYear(); i++) {
      this.anios.push(i);
    }
  }

  ngOnInit(): void {
    this.generarReporte();
  }

  generarReporte(): void {
    this.loading = true;
    this.error = '';

    const url = `${environment.apiUrl}/admin/payroll/report?mes=${this.mes}&anio=${this.anio}`;

    this.http.get<ReportePagos>(url).subscribe({
      next: (data) => {
        this.reporte = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Error generando reporte';
        this.loading = false;
      },
    });
  }

  formatCurrency(value: string | number, moneda: string = 'PEN'): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    const symbol = moneda === 'USD' ? '$' : 'S/';
    return `${symbol}${num.toFixed(2)}`;
  }

  parseFloat(value: string): number {
    return parseFloat(value) || 0;
  }
}
