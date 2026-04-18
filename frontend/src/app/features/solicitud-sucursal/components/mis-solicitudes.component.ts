import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SolicitudSucursalService } from '../services/solicitud-sucursal.service';
import { SolicitudUsuario, EstadoSolicitud } from '../models/solicitud.model';

@Component({
  selector: 'app-mis-solicitudes',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './mis-solicitudes.component.html',
  styleUrls: ['./mis-solicitudes.component.scss'],
})
export class MisSolicitudesComponent implements OnInit {
  private readonly solicitudService = inject(SolicitudSucursalService);

  solicitudes = signal<SolicitudUsuario[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  // Enum para el template
  EstadoSolicitud = EstadoSolicitud;

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.solicitudService.obtenerMisSolicitudes().subscribe({
      next: (solicitudes) => {
        this.solicitudes.set(solicitudes);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.error?.message || 'Error al cargar las solicitudes');
      },
    });
  }

  cancelarSolicitud(id_solicitud: number, nombre_sucursal: string): void {
    if (!confirm(`¿Estás seguro de cancelar tu solicitud para ${nombre_sucursal}?`)) {
      return;
    }

    this.solicitudService.cancelarSolicitud(id_solicitud).subscribe({
      next: (response) => {
        this.successMessage.set(response.message);
        this.cargarSolicitudes(); // Recargar lista

        // Limpiar mensaje después de 3 segundos
        setTimeout(() => {
          this.successMessage.set('');
        }, 3000);
      },
      error: (error) => {
        this.errorMessage.set(error.error?.message || 'Error al cancelar la solicitud');
      },
    });
  }

  getEstadoBadgeClass(estado: EstadoSolicitud): string {
    switch (estado) {
      case EstadoSolicitud.PENDIENTE:
        return 'badge-warning';
      case EstadoSolicitud.APROBADA:
        return 'badge-success';
      case EstadoSolicitud.RECHAZADA:
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  getEstadoIcon(estado: EstadoSolicitud): string {
    switch (estado) {
      case EstadoSolicitud.PENDIENTE:
        return 'fa-clock';
      case EstadoSolicitud.APROBADA:
        return 'fa-check-circle';
      case EstadoSolicitud.RECHAZADA:
        return 'fa-times-circle';
      default:
        return 'fa-question-circle';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
