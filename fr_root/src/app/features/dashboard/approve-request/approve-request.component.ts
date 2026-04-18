import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

export interface AdminRequestInfo {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  fecha_solicitud: string;
  ip: string;
  user_agent: string;
  telefono?: string;
  fotoUrl?: string;
  mensajeSolicitante?: string;
}

@Component({
  selector: 'app-approve-request',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './approve-request.component.html',
  styleUrls: ['./approve-request.component.scss'],
})
export class ApproveRequestComponent implements OnInit {
  token: string = '';
  requestInfo: AdminRequestInfo | null = null;
  loading: boolean = true;
  error: string = '';
  processing: boolean = false;

  // Para el modal de rechazo
  showRejectModal: boolean = false;
  motivoRechazo: string = '';

  // Para el modal de aprobación
  showApproveModal: boolean = false;

  // Para mensajes de éxito
  showSuccessMessage: boolean = false;
  successMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token') || '';

    console.log('🔍 [ApproveRequest] Token recibido:', this.token);

    if (!this.token) {
      this.error = 'Token no proporcionado';
      this.loading = false;
      return;
    }

    this.loadRequestInfo();
  }

  loadRequestInfo(): void {
    this.loading = true;
    this.error = '';

    console.log('📡 [ApproveRequest] Cargando información de solicitud...');

    this.authService.getAdminRequest(this.token).subscribe({
      next: (info: any) => {
        console.log('✅ [ApproveRequest] Información recibida:', info);
        console.log('✅ [ApproveRequest] Tipo de info:', typeof info);
        console.log('✅ [ApproveRequest] info.usuario:', info.usuario);
        console.log('✅ [ApproveRequest] info.estado:', info.estado);

        // Verificar que la respuesta tenga la estructura correcta
        if (!info || !info.usuario) {
          console.error('❌ [ApproveRequest] Estructura de respuesta inválida');
          this.error = 'Respuesta del servidor en formato inválido';
          this.loading = false;
          return;
        }

        // Mapear la respuesta del backend a la estructura esperada
        this.requestInfo = {
          id: info.id,
          estado: info.estado,
          fecha_solicitud: info.fechaSolicitud,
          email: info.usuario.email,
          nombre: info.usuario.nombre,
          apellido: '', // El backend no devuelve apellido en esta estructura
          ip: info.ipSolicitud || 'N/A',
          user_agent: info.userAgent || 'N/A',
          telefono: info.usuario.telefono,
          fotoUrl: info.usuario.fotoUrl,
          mensajeSolicitante: info.mensajeSolicitante,
        };

        console.log('✅ [ApproveRequest] requestInfo mapeado:', this.requestInfo);
        this.loading = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
        console.log('✅ [ApproveRequest] Loading establecido a false');

        // Verificar si ya fue procesada
        if (info.estado !== 'pendiente') {
          this.error = `Esta solicitud ya fue ${info.estado}`;
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        this.loading = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
        console.error('❌ [ApproveRequest] Error al cargar solicitud:', err);
        console.error('❌ [ApproveRequest] Status:', err.status);
        console.error('❌ [ApproveRequest] Error body:', err.error);

        // Mensajes de error más específicos
        if (err.status === 404) {
          this.error = 'Solicitud no encontrada. El token puede haber expirado o ser inválido.';
        } else if (err.status === 403) {
          this.error = 'No tienes permisos para ver esta solicitud. Debes ser superadmin.';
        } else if (err.status === 400) {
          this.error = err.error?.message || 'La solicitud no es válida o ya fue procesada.';
        } else {
          this.error = err.error?.message || 'Error al cargar la información de la solicitud';
        }
      },
    });
  }

  approveRequest(): void {
    // Mostrar modal de confirmación
    this.showApproveModal = true;
  }

  confirmApprove(): void {
    this.showApproveModal = false;
    this.processing = true;

    console.log('✅ [ApproveRequest] Aprobando solicitud...');

    this.authService.approveAdmin(this.token).subscribe({
      next: (response: any) => {
        console.log('✅ [ApproveRequest] Solicitud aprobada:', response);
        this.processing = false;
        this.successMessage = response.message || 'Administrador aprobado exitosamente';
        this.showSuccessMessage = true;

        // Redirigir después de 2 segundos
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
      error: (err: any) => {
        this.processing = false;
        this.error = err.error?.message || 'Error al aprobar la solicitud';
        console.error('❌ [ApproveRequest] Error al aprobar:', err);
      },
    });
  }

  cancelApprove(): void {
    this.showApproveModal = false;
  }

  openRejectModal(): void {
    this.showRejectModal = true;
  }

  closeRejectModal(): void {
    this.showRejectModal = false;
    this.motivoRechazo = '';
  }

  rejectRequest(): void {
    if (!this.motivoRechazo.trim()) {
      alert('Por favor, proporciona un motivo de rechazo');
      return;
    }

    this.processing = true;

    console.log('❌ [ApproveRequest] Rechazando solicitud...');

    this.authService.rejectAdmin(this.token, this.motivoRechazo).subscribe({
      next: (response: any) => {
        console.log('✅ [ApproveRequest] Solicitud rechazada:', response);
        this.showRejectModal = false;
        this.successMessage = response.message || 'Solicitud rechazada exitosamente';
        this.showSuccessMessage = true;

        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
      error: (err: any) => {
        this.processing = false;
        alert(err.error?.message || 'Error al rechazar la solicitud');
        console.error('❌ [ApproveRequest] Error al rechazar:', err);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
