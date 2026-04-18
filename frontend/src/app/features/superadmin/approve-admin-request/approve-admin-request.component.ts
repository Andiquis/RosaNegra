import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService, AdminRequestInfo } from '../../../core/services/auth.service';

@Component({
  selector: 'app-approve-admin-request',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './approve-admin-request.component.html',
  styleUrls: ['./approve-admin-request.component.scss'],
})
export class ApproveAdminRequestComponent implements OnInit {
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
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token') || '';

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

    this.authService.getAdminRequest(this.token).subscribe({
      next: (info) => {
        this.requestInfo = info;
        this.loading = false;

        // Verificar si ya fue procesada
        if (info.estado !== 'pendiente') {
          this.error = `Esta solicitud ya fue ${info.estado}`;
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ [ApproveAdminRequest] Error al cargar solicitud:', err);
        console.error('❌ [ApproveAdminRequest] Status:', err.status);
        console.error('❌ [ApproveAdminRequest] Error body:', err.error);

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
    // Mostrar modal de confirmación en lugar de alert
    this.showApproveModal = true;
  }

  confirmApprove(): void {
    this.showApproveModal = false;
    this.processing = true;

    this.authService.approveAdmin(this.token).subscribe({
      next: (response) => {
        this.processing = false;
        this.successMessage = response.message;
        this.showSuccessMessage = true;

        // Redirigir después de 2 segundos
        setTimeout(() => {
          this.router.navigate(['/superadmin/dashboard']);
        }, 2000);
      },
      error: (err) => {
        this.processing = false;
        this.error = err.error?.message || 'Error al aprobar la solicitud';
        console.error('Error al aprobar:', err);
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
    this.processing = true;

    this.authService.rejectAdmin(this.token, this.motivoRechazo).subscribe({
      next: (response) => {
        this.showRejectModal = false;
        alert(response.message);
        this.router.navigate(['/superadmin/dashboard']);
      },
      error: (err) => {
        this.processing = false;
        alert(err.error?.message || 'Error al rechazar la solicitud');
        console.error('Error al rechazar:', err);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/superadmin/dashboard']);
  }
}
