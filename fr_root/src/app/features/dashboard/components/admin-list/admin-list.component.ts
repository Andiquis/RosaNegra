import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AuthService,
  AdminWithRequests,
  AdminRequest,
} from '../../../../core/services/auth.service';

@Component({
  selector: 'app-admin-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-list.component.html',
  styleUrls: ['./admin-list.component.scss'],
})
export class AdminListComponent implements OnInit {
  admins: AdminWithRequests[] = [];
  filteredAdmins: AdminWithRequests[] = [];
  allRequests: AdminRequest[] = [];
  loading = false;
  error: string | null = null;

  // Filtros
  filterStatus: 'all' | 'with-requests' | 'no-requests' | 'pending' | 'approved' | 'rejected' =
    'all';
  sortBy: 'name' | 'date' | 'requests' = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';
  searchTerm = '';

  // Modal
  selectedAdmin: AdminWithRequests | null = null;
  showModal = false;

  // Modales de aprobación/rechazo rápido
  showQuickApproveModal = false;
  showQuickRejectModal = false;
  adminToProcess: AdminWithRequests | null = null;
  motivoRechazo = '';
  processing = false;
  successMessage = '';
  errorMessage = '';

  constructor(private authService: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    console.log('🚀 AdminListComponent inicializado');
    this.loadAdmins();
  }

  loadAdmins(): void {
    console.log('📥 Iniciando carga de administradores...');
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges(); // Forzar detección de cambios

    this.authService.getAdminsWithRequests().subscribe({
      next: (data) => {
        console.log('✅ Datos recibidos:', data);
        this.admins = data;
        this.filteredAdmins = [...data]; // Inicializar filteredAdmins primero
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
        console.log('✅ Administradores cargados y filtrados:', this.filteredAdmins.length);
      },
      error: (err) => {
        console.error('❌ Error cargando administradores:', err);
        this.error = 'Error al cargar la lista de administradores';
        this.loading = false;
        this.cdr.detectChanges(); // Forzar detección de cambios
      },
    });
  }

  loadAllRequests(): void {
    this.authService.getAllAdminRequests().subscribe({
      next: (data) => {
        this.allRequests = data;
        console.log('✅ Historial completo cargado:', data);
      },
      error: (err) => {
        console.error('❌ Error cargando historial:', err);
      },
    });
  }

  applyFilters(): void {
    let filtered = [...this.admins];

    // Filtro por búsqueda
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (admin) =>
          admin.email.toLowerCase().includes(term) || admin.nombre.toLowerCase().includes(term)
      );
    }

    // Filtro por estado
    switch (this.filterStatus) {
      case 'with-requests':
        filtered = filtered.filter((admin) => admin.solicitudes.total > 0);
        break;
      case 'no-requests':
        filtered = filtered.filter((admin) => admin.solicitudes.total === 0);
        break;
      case 'pending':
        filtered = filtered.filter((admin) => admin.solicitudes.pendientes > 0);
        break;
      case 'approved':
        filtered = filtered.filter((admin) => admin.solicitudes.aprobadas > 0);
        break;
      case 'rejected':
        filtered = filtered.filter((admin) => admin.solicitudes.rechazadas > 0);
        break;
    }

    // Ordenamiento
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (this.sortBy) {
        case 'name':
          comparison = a.nombre.localeCompare(b.nombre);
          break;
        case 'date':
          const dateA = a.ultimoLogin ? new Date(a.ultimoLogin).getTime() : 0;
          const dateB = b.ultimoLogin ? new Date(b.ultimoLogin).getTime() : 0;
          comparison = dateA - dateB;
          break;
        case 'requests':
          comparison = a.solicitudes.total - b.solicitudes.total;
          break;
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });

    this.filteredAdmins = filtered;
  }

  setFilter(status: typeof this.filterStatus): void {
    this.filterStatus = status;
    this.applyFilters();
  }

  setSort(field: typeof this.sortBy): void {
    if (this.sortBy === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  onSearchChange(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.applyFilters();
  }

  viewDetails(admin: AdminWithRequests): void {
    this.selectedAdmin = admin;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedAdmin = null;
  }

  getStatusBadgeClass(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return 'badge-warning';
      case 'aprobado':
        return 'badge-success';
      case 'rechazado':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  getStatusText(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente';
      case 'aprobado':
        return 'Aprobado';
      case 'rechazado':
        return 'Rechazado';
      default:
        return estado;
    }
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getActiveClass(isActive: boolean): string {
    return isActive ? 'text-emerald-500' : 'text-red-500';
  }

  getTotalStats() {
    return {
      total: this.admins.length,
      withRequests: this.admins.filter((a) => a.solicitudes.total > 0).length,
      pending: this.admins.filter((a) => a.solicitudes.pendientes > 0).length,
      approved: this.admins.filter((a) => a.solicitudes.aprobadas > 0).length,
      rejected: this.admins.filter((a) => a.solicitudes.rechazadas > 0).length,
    };
  }

  // Aprobación rápida
  quickApprove(admin: AdminWithRequests): void {
    if (!admin.solicitudes.ultima) {
      console.error('No hay solicitud para aprobar');
      return;
    }
    this.adminToProcess = admin;
    this.showQuickApproveModal = true;
  }

  confirmQuickApprove(): void {
    if (!this.adminToProcess?.solicitudes.ultima) return;

    this.processing = true;
    const token = this.adminToProcess.solicitudes.ultima.token;

    console.log('🔄 [QuickApprove] Iniciando aprobación...');
    console.log('🔑 [QuickApprove] Token:', token);
    console.log('👤 [QuickApprove] Admin:', this.adminToProcess.nombre);

    this.authService.approveAdmin(token).subscribe({
      next: (response: any) => {
        console.log('✅ [QuickApprove] Solicitud aprobada:', response);
        this.processing = false;
        this.successMessage = response.message || 'Administrador aprobado exitosamente';
        this.showQuickApproveModal = false;
        this.adminToProcess = null;
        this.cdr.detectChanges(); // Forzar detección de cambios

        // Mostrar mensaje de éxito por 2 segundos
        setTimeout(() => {
          this.successMessage = '';
          this.loadAdmins(); // Recargar lista
        }, 2000);
      },
      error: (err: any) => {
        console.error('❌ [QuickApprove] Error al aprobar:', err);
        console.error('❌ [QuickApprove] Error status:', err.status);
        console.error('❌ [QuickApprove] Error body:', err.error);
        this.processing = false;
        this.errorMessage = err.error?.message || 'Error al aprobar la solicitud';
        this.cdr.detectChanges(); // Forzar detección de cambios

        setTimeout(() => {
          this.errorMessage = '';
        }, 3000);
      },
    });
  }

  cancelQuickApprove(): void {
    this.showQuickApproveModal = false;
    this.adminToProcess = null;
  }

  // Rechazo rápido
  quickReject(admin: AdminWithRequests): void {
    if (!admin.solicitudes.ultima) {
      console.error('No hay solicitud para rechazar');
      return;
    }
    this.adminToProcess = admin;
    this.motivoRechazo = '';
    this.showQuickRejectModal = true;
  }

  confirmQuickReject(): void {
    if (!this.adminToProcess?.solicitudes.ultima) return;

    if (!this.motivoRechazo.trim()) {
      alert('Por favor, proporciona un motivo de rechazo');
      return;
    }

    this.processing = true;
    const token = this.adminToProcess.solicitudes.ultima.token;
    this.authService.rejectAdmin(token, this.motivoRechazo).subscribe({
      next: (response: any) => {
        console.log('✅ Solicitud rechazada:', response);
        this.processing = false;
        this.successMessage = response.message || 'Solicitud rechazada exitosamente';
        this.showQuickRejectModal = false;
        this.adminToProcess = null;
        this.motivoRechazo = '';

        // Mostrar mensaje de éxito por 2 segundos
        setTimeout(() => {
          this.successMessage = '';
          this.loadAdmins(); // Recargar lista
        }, 2000);
      },
      error: (err: any) => {
        console.error('❌ Error al rechazar:', err);
        this.processing = false;
        this.errorMessage = err.error?.message || 'Error al rechazar la solicitud';

        setTimeout(() => {
          this.errorMessage = '';
        }, 3000);
      },
    });
  }

  cancelQuickReject(): void {
    this.showQuickRejectModal = false;
    this.adminToProcess = null;
    this.motivoRechazo = '';
  }
}
