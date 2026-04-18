import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  CompanyManagementService,
  Empresa,
  Sucursal,
  EstadoEmpresa,
  CreateEmpresaDto,
  CreateSucursalDto,
  Estadisticas,
} from '../../../core/services/company-management.service';

@Component({
  selector: 'app-company-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './company-management.component.html',
  styleUrls: ['./company-management.component.scss'],
})
export class CompanyManagementComponent implements OnInit {
  activeTab: 'empresas' | 'sucursales' | 'estadisticas' = 'empresas';

  // Empresas
  empresas: Empresa[] = [];
  selectedEmpresa: Empresa | null = null;
  showEmpresaModal = false;
  empresaForm: Partial<CreateEmpresaDto> = {};
  isEditingEmpresa = false;

  // Sucursales
  sucursales: Sucursal[] = [];
  selectedSucursal: Sucursal | null = null;
  showSucursalModal = false;
  sucursalForm: Partial<CreateSucursalDto> = {};
  isEditingSucursal = false;

  // Estadísticas
  estadisticas: Estadisticas | null = null;

  // Estados
  EstadoEmpresa = EstadoEmpresa;
  filtroEstado: EstadoEmpresa | '' = '';

  loading = false;
  errorMessage = '';
  successMessage = '';
  modalErrorMessage = '';

  constructor(private companyService: CompanyManagementService) {}

  ngOnInit(): void {
    this.loadEmpresas();
    this.loadEstadisticas();
  }

  // ==========================================
  // NAVEGACIÓN
  // ==========================================

  setActiveTab(tab: 'empresas' | 'sucursales' | 'estadisticas'): void {
    this.activeTab = tab;
    if (tab === 'empresas') {
      this.loadEmpresas();
    } else if (tab === 'sucursales') {
      this.loadSucursales();
    } else if (tab === 'estadisticas') {
      this.loadEstadisticas();
    }
  }

  // ==========================================
  // EMPRESAS
  // ==========================================

  loadEmpresas(): void {
    this.loading = true;
    const estado = this.filtroEstado || undefined;
    this.companyService.getAllEmpresas(estado as EstadoEmpresa).subscribe({
      next: (data) => {
        this.empresas = data;
        this.loading = false;
      },
      error: (error) => {
        this.showError('Error al cargar empresas');
        this.loading = false;
      },
    });
  }

  openEmpresaModal(empresa?: Empresa): void {
    this.isEditingEmpresa = !!empresa;
    this.empresaForm = empresa ? { ...empresa } : {};
    this.selectedEmpresa = empresa || null;
    this.showEmpresaModal = true;
    this.modalErrorMessage = '';
  }

  closeEmpresaModal(): void {
    this.showEmpresaModal = false;
    this.empresaForm = {};
    this.selectedEmpresa = null;
    this.modalErrorMessage = '';
  }

  saveEmpresa(): void {
    this.modalErrorMessage = '';

    if (!this.empresaForm.nombre_empresa) {
      this.modalErrorMessage = 'El nombre de la empresa es requerido';
      return;
    }

    this.loading = true;

    const observable =
      this.isEditingEmpresa && this.selectedEmpresa
        ? this.companyService.updateEmpresa(this.selectedEmpresa.id_empresa, this.empresaForm)
        : this.companyService.createEmpresa(this.empresaForm as CreateEmpresaDto);

    observable.subscribe({
      next: () => {
        this.showSuccess(
          this.isEditingEmpresa
            ? 'Empresa actualizada correctamente'
            : 'Empresa creada correctamente'
        );
        this.closeEmpresaModal();
        this.loadEmpresas();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al guardar empresa:', error);
        this.modalErrorMessage = this.extractErrorMessage(error);
        this.loading = false;
      },
    });
  }

  aprobarEmpresa(id: number): void {
    if (!confirm('¿Está seguro de aprobar esta empresa?')) return;

    this.companyService.aprobarEmpresa(id).subscribe({
      next: () => {
        this.showSuccess('Empresa aprobada correctamente');
        this.loadEmpresas();
      },
      error: (error) => {
        this.showError(error.error?.message || 'Error al aprobar empresa');
      },
    });
  }

  rechazarEmpresa(id: number): void {
    if (!confirm('¿Está seguro de rechazar esta empresa?')) return;

    this.companyService.rechazarEmpresa(id).subscribe({
      next: () => {
        this.showSuccess('Empresa rechazada correctamente');
        this.loadEmpresas();
      },
      error: (error) => {
        this.showError(error.error?.message || 'Error al rechazar empresa');
      },
    });
  }

  deleteEmpresa(id: number): void {
    if (!confirm('¿Está seguro de eliminar esta empresa?')) return;

    this.companyService.deleteEmpresa(id).subscribe({
      next: () => {
        this.showSuccess('Empresa eliminada correctamente');
        this.loadEmpresas();
      },
      error: (error) => {
        this.showError(error.error?.message || 'Error al eliminar empresa');
      },
    });
  }

  // ==========================================
  // SUCURSALES
  // ==========================================

  loadSucursales(): void {
    this.loading = true;
    this.companyService.getAllSucursales().subscribe({
      next: (data) => {
        this.sucursales = data;
        this.loading = false;
      },
      error: (error) => {
        this.showError('Error al cargar sucursales');
        this.loading = false;
      },
    });
  }

  openSucursalModal(sucursal?: Sucursal): void {
    this.isEditingSucursal = !!sucursal;
    this.sucursalForm = sucursal ? { ...sucursal } : { pais_sucursal: 'Perú' };
    this.selectedSucursal = sucursal || null;
    this.showSucursalModal = true;
    this.modalErrorMessage = '';

    // Cargar empresas si no están cargadas
    if (this.empresas.length === 0) {
      this.companyService.getAllEmpresas().subscribe({
        next: (data) => {
          this.empresas = data;
        },
        error: (error) => {
          console.error('Error al cargar empresas:', error);
        },
      });
    }
  }

  closeSucursalModal(): void {
    this.showSucursalModal = false;
    this.sucursalForm = {};
    this.selectedSucursal = null;
    this.modalErrorMessage = '';
  }

  saveSucursal(): void {
    this.modalErrorMessage = '';

    if (!this.sucursalForm.nombre_sucursal) {
      this.modalErrorMessage = 'El nombre de la sucursal es requerido';
      return;
    }

    if (!this.isEditingSucursal && !this.sucursalForm.password_sucursal) {
      this.modalErrorMessage = 'La contraseña es requerida para nuevas sucursales';
      return;
    }

    if (!this.sucursalForm.id_empresa) {
      this.modalErrorMessage = 'Debe seleccionar una empresa';
      return;
    }

    this.loading = true;

    // Convertir id_empresa a número si viene como string
    const sucursalData = {
      ...this.sucursalForm,
      id_empresa: Number(this.sucursalForm.id_empresa),
    };

    const observable =
      this.isEditingSucursal && this.selectedSucursal
        ? this.companyService.updateSucursal(this.selectedSucursal.id_sucursal, sucursalData)
        : this.companyService.createSucursal(sucursalData as CreateSucursalDto);

    observable.subscribe({
      next: () => {
        this.showSuccess(
          this.isEditingSucursal
            ? 'Sucursal actualizada correctamente'
            : 'Sucursal creada correctamente'
        );
        this.closeSucursalModal();
        this.loadSucursales();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al guardar sucursal:', error);
        this.modalErrorMessage = this.extractErrorMessage(error);
        this.loading = false;
      },
    });
  }

  deleteSucursal(id: number): void {
    if (!confirm('¿Está seguro de eliminar esta sucursal?')) return;

    this.companyService.deleteSucursal(id).subscribe({
      next: () => {
        this.showSuccess('Sucursal eliminada correctamente');
        this.loadSucursales();
      },
      error: (error) => {
        this.showError(error.error?.message || 'Error al eliminar sucursal');
      },
    });
  }

  viewSucursales(empresa: Empresa): void {
    this.selectedEmpresa = empresa;
    this.activeTab = 'sucursales';
    this.loading = true;
    this.companyService.getSucursalesByEmpresa(empresa.id_empresa).subscribe({
      next: (data) => {
        this.sucursales = data;
        this.loading = false;
      },
      error: (error) => {
        this.showError('Error al cargar sucursales');
        this.loading = false;
      },
    });
  }

  // ==========================================
  // ESTADÍSTICAS
  // ==========================================

  loadEstadisticas(): void {
    this.companyService.getEstadisticas().subscribe({
      next: (data) => {
        this.estadisticas = data;
      },
      error: (error) => {
        this.showError('Error al cargar estadísticas');
      },
    });
  }

  // ==========================================
  // UTILIDADES
  // ==========================================

  getEstadoBadgeClass(estado: string): string {
    const classes: { [key: string]: string } = {
      pendiente: 'badge-warning',
      aprobada: 'badge-success',
      rechazada: 'badge-danger',
      inactiva: 'badge-secondary',
      suspendida: 'badge-dark',
      activa: 'badge-success',
      bloqueada: 'badge-danger',
    };
    return classes[estado] || 'badge-secondary';
  }

  showError(message: string): void {
    this.errorMessage = message;
    setTimeout(() => (this.errorMessage = ''), 5000);
  }

  showSuccess(message: string): void {
    this.successMessage = message;
    setTimeout(() => (this.successMessage = ''), 3000);
  }

  extractErrorMessage(error: any): string {
    if (error.error?.message) {
      if (Array.isArray(error.error.message)) {
        return error.error.message.join(', ');
      }
      return error.error.message;
    }
    if (error.message) {
      return error.message;
    }
    return 'Error al procesar la solicitud';
  }
}
