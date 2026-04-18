import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SolicitudSucursalService } from '../../solicitud-sucursal/services/solicitud-sucursal.service';
import { SolicitudUsuario } from '../../solicitud-sucursal/models/solicitud.model';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './employee-management.component.html',
  styleUrls: ['./employee-management.component.scss'],
})
export class EmployeeManagementComponent implements OnInit {
  private solicitudService = inject(SolicitudSucursalService);

  solicitudes: SolicitudUsuario[] = [];
  loading = false;
  error: string | null = null;

  // Filtros
  filtroEstado: 'todas' | 'pendiente' | 'aprobada' | 'rechazada' = 'todas';
  searchTerm = '';

  // Estadísticas
  stats = {
    total: 0,
    pendientes: 0,
    aprobadas: 0,
    rechazadas: 0,
  };

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.loading = true;
    this.error = null;

    this.solicitudService.obtenerTodasSolicitudes().subscribe({
      next: (data) => {
        this.solicitudes = data;
        this.calcularEstadisticas();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar solicitudes:', err);
        this.error = 'Error al cargar las solicitudes';
        this.loading = false;
      },
    });
  }

  calcularEstadisticas(): void {
    this.stats.total = this.solicitudes.length;
    this.stats.pendientes = this.solicitudes.filter((s) => s.estado === 'pendiente').length;
    this.stats.aprobadas = this.solicitudes.filter((s) => s.estado === 'aprobada').length;
    this.stats.rechazadas = this.solicitudes.filter((s) => s.estado === 'rechazada').length;
  }

  get solicitudesFiltradas(): SolicitudUsuario[] {
    let resultado = this.solicitudes;

    // Filtrar por estado
    if (this.filtroEstado !== 'todas') {
      resultado = resultado.filter((s) => s.estado === this.filtroEstado);
    }

    // Filtrar por búsqueda
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      resultado = resultado.filter(
        (s) =>
          s.nombre_user?.toLowerCase().includes(term) ||
          s.email_user?.toLowerCase().includes(term) ||
          s.nombre_sucursal?.toLowerCase().includes(term) ||
          s.nombre_empresa?.toLowerCase().includes(term)
      );
    }

    return resultado;
  }

  setFiltroEstado(estado: 'todas' | 'pendiente' | 'aprobada' | 'rechazada'): void {
    this.filtroEstado = estado;
  }

  aprobarSolicitud(solicitudId: number): void {
    // Aquí podrías abrir un modal para ingresar cargo, salario, rol
    const cargo = prompt('Ingrese el cargo:');
    const salario = prompt('Ingrese el salario:');
    const id_rol = prompt('Ingrese el ID del rol (1-3):');

    if (!cargo || !salario || !id_rol) {
      alert('Debe completar todos los campos');
      return;
    }

    this.solicitudService
      .aprobarSolicitud(solicitudId, {
        cargo,
        salario: parseFloat(salario),
        id_rol: parseInt(id_rol),
      })
      .subscribe({
        next: () => {
          alert('Solicitud aprobada exitosamente');
          this.cargarSolicitudes();
        },
        error: (err) => {
          console.error('Error al aprobar solicitud:', err);
          alert('Error al aprobar la solicitud');
        },
      });
  }

  rechazarSolicitud(solicitudId: number): void {
    const motivo = prompt('Ingrese el motivo del rechazo:');
    if (!motivo) {
      alert('Debe ingresar un motivo');
      return;
    }

    this.solicitudService.rechazarSolicitud(solicitudId, { motivo }).subscribe({
      next: () => {
        alert('Solicitud rechazada');
        this.cargarSolicitudes();
      },
      error: (err) => {
        console.error('Error al rechazar solicitud:', err);
        alert('Error al rechazar la solicitud');
      },
    });
  }

  getEstadoBadgeClass(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return 'badge-warning';
      case 'aprobada':
        return 'badge-success';
      case 'rechazada':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  getEstadoLabel(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente';
      case 'aprobada':
        return 'Aprobada';
      case 'rechazada':
        return 'Rechazada';
      default:
        return estado;
    }
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  copiarCodigoInvitacion(codigo: string): void {
    navigator.clipboard.writeText(codigo).then(
      () => {
        alert('Código copiado al portapapeles');
      },
      (err) => {
        console.error('Error al copiar:', err);
      }
    );
  }

  generarEnlaceInvitacion(codigoSucursal: string): string {
    const baseUrl = window.location.origin;
    return `${baseUrl}/solicitudes/crear?codigo=${codigoSucursal}`;
  }

  copiarEnlaceInvitacion(codigoSucursal: string): void {
    const enlace = this.generarEnlaceInvitacion(codigoSucursal);
    navigator.clipboard.writeText(enlace).then(
      () => {
        alert('Enlace copiado al portapapeles');
      },
      (err) => {
        console.error('Error al copiar:', err);
      }
    );
  }
}
