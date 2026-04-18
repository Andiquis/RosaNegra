import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface EmpleadoAsistencia {
  id: number;
  codigo: string;
  nombre: string;
  foto_url: string | null;
  cargo: string;
  sucursal: string;
  diasTrabajados: number;
  diasPuntual: number;
  diasTardanza: number;
  minutosTardanza: number;
  horasTrabajadas: number;
  porcentajePuntualidad: string;
}

interface ReporteAsistencias {
  periodo: { inicio: string; fin: string };
  estadisticas: {
    totalDiasTrabajados: number;
    diasPuntuales: number;
    diasTardanza: number;
    porcentajePuntualidad: number;
    totalMinutosTardanza: number;
    totalHorasTrabajadas: number;
  };
  empleados: EmpleadoAsistencia[];
}

interface Sucursal {
  id_sucursal: number;
  nombre_sucursal: string;
}

@Component({
  selector: 'app-attendance-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance-report.component.html',
  styleUrls: ['./attendance-report.component.scss'],
})
export class AttendanceReportComponent implements OnInit {
  reporte: ReporteAsistencias | null = null;
  sucursales: Sucursal[] = [];
  loading = false;
  error = '';

  // Filtros
  fechaInicio = '';
  fechaFin = '';
  idSucursal = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.setFechasDefecto();
    this.cargarSucursales();
    this.generarReporte();
  }

  setFechasDefecto(): void {
    const hoy = new Date();
    const primerDia = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    this.fechaInicio = primerDia.toISOString().split('T')[0];
    this.fechaFin = hoy.toISOString().split('T')[0];
  }

  cargarSucursales(): void {
    this.http.get<Sucursal[]>(`${environment.apiUrl}/admin/attendance/sucursales`).subscribe({
      next: (data) => (this.sucursales = data),
      error: (err) => console.error('Error cargando sucursales:', err),
    });
  }

  generarReporte(): void {
    this.loading = true;
    this.error = '';

    let url = `${environment.apiUrl}/admin/attendance/report?fechaInicio=${this.fechaInicio}&fechaFin=${this.fechaFin}`;
    if (this.idSucursal) {
      url += `&idSucursal=${this.idSucursal}`;
    }

    this.http.get<ReporteAsistencias>(url).subscribe({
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

  formatHoras(horas: number): string {
    const hrs = Math.floor(horas);
    const mins = Math.round((horas - hrs) * 60);
    return `${hrs}h ${mins}m`;
  }

  getEstadoClass(porcentaje: string): string {
    const pct = parseFloat(porcentaje);
    if (pct >= 90) return 'excelente';
    if (pct >= 75) return 'bueno';
    if (pct >= 50) return 'regular';
    return 'bajo';
  }
}
