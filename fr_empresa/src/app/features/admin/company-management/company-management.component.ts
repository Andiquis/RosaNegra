import { Component, OnInit, inject } from '@angular/core';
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
import { ConfirmationModalService } from '../../../shared/services/confirmation-modal.service';
// COMENTADO: Facturación deshabilitada hasta integrar Culqi
// import { BillingService, EstadoFacturacionResponse } from '../../../core/services/billing.service';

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
  showPassword = false;
  confirmPassword = '';

  // Estadísticas
  estadisticas: Estadisticas | null = null;

  // COMENTADO: Facturación deshabilitada hasta integrar Culqi
  // Facturación
  showBillingModal = false;
  // billingData: EstadoFacturacionResponse | null = null;
  billingData: any = null; // Placeholder
  loadingBilling = false;

  // Estados
  EstadoEmpresa = EstadoEmpresa;
  filtroEstado: EstadoEmpresa | '' = '';

  loading = false;
  errorMessage = '';
  successMessage = '';
  modalErrorMessage = '';

  private confirmModal = inject(ConfirmationModalService);

  constructor(
    private companyService: CompanyManagementService,
    // COMENTADO: Facturación deshabilitada hasta integrar Culqi
    // private billingService: BillingService
  ) {}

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

  // ========================================================
  // FACTURACIÓN DESHABILITADA TEMPORALMENTE
  // TODO: Restaurar cuando se integre Culqi
  // ========================================================

  openBillingModal(_empresa: Empresa): void {
    // Facturación deshabilitada hasta integrar Culqi
    this.showError('⚠️ Facturación no disponible. Integración con Culqi pendiente.');
  }

  closeBillingModal(): void {
    this.showBillingModal = false;
    this.billingData = null;
    this.selectedEmpresa = null;
  }

  pagarActivacion(): void {
    // Facturación deshabilitada hasta integrar Culqi
    this.showError('⚠️ Pagos no disponibles. Integración con Culqi pendiente.');
  }

  simularPagoActivacion(): void {
    // Facturación deshabilitada hasta integrar Culqi
    this.showError('⚠️ Simulación de pagos no disponible. Integración con Culqi pendiente.');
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

  async deleteEmpresa(id: number, nombreEmpresa: string): Promise<void> {
    const result = await this.confirmModal.confirmDeletion({
      title: '⚠️ Eliminar Empresa',
      message: `Está a punto de eliminar la empresa "${nombreEmpresa}". Esta acción NO SE PUEDE DESHACER.`,
      confirmText: nombreEmpresa,
      warningItems: [
        'Todos los datos de la empresa',
        'Todas sus sucursales asociadas',
        'Todo el historial de facturación',
        'Todos los registros y documentos',
      ],
    });

    if (!result.confirmed) return;

    this.loading = true;
    this.companyService.deleteEmpresa(id).subscribe({
      next: () => {
        this.showSuccess(`✅ Empresa "${nombreEmpresa}" eliminada correctamente`);
        this.loadEmpresas();
        this.loading = false;
      },
      error: (error) => {
        this.showError(error.error?.message || 'Error al eliminar empresa');
        this.loading = false;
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

  async deleteSucursal(id: number): Promise<void> {
    const result = await this.confirmModal.confirm({
      type: 'danger',
      title: 'Eliminar Sucursal',
      message: '¿Está seguro de eliminar esta sucursal? Esta acción no se puede deshacer.',
      icon: 'fas fa-store-slash',
      confirmButton: { text: 'Eliminar', type: 'danger', icon: 'fas fa-trash' },
    });

    if (!result.confirmed) return;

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

  async viewSucursalPassword(id: number, nombreSucursal: string): Promise<void> {
    // Primer modal: elegir entre automática o personalizada
    const opcionResult = await this.confirmModal.confirm({
      type: 'confirm',
      title: '🔑 Cambiar Contraseña',
      message: `¿Qué tipo de contraseña desea establecer para la sucursal "${nombreSucursal}"?`,
      icon: 'fas fa-key',
      confirmButton: { text: 'Contraseña Automática', type: 'primary', icon: 'fas fa-random' },
      cancelButton: { text: 'Definir mi Contraseña', type: 'warning', icon: 'fas fa-keyboard' },
    });

    let customPassword: string | undefined;

    if (!opcionResult.confirmed) {
      // Usuario eligió definir su propia contraseña
      const passResult = await this.confirmModal.confirm({
        type: 'prompt',
        title: '🔐 Definir Contraseña',
        message: `Ingrese la nueva contraseña para "${nombreSucursal}". Mínimo 6 caracteres.`,
        icon: 'fas fa-lock',
        inputLabel: 'Nueva contraseña',
        inputPlaceholder: 'Mínimo 6 caracteres...',
        inputType: 'text',
        inputRequired: true,
        confirmButton: { text: 'Establecer Contraseña', type: 'success', icon: 'fas fa-check' },
        cancelButton: { text: 'Cancelar', type: 'secondary' },
      });

      if (!passResult.confirmed || !passResult.inputValue) return;

      if (passResult.inputValue.length < 6) {
        await this.confirmModal.alert('Error', 'La contraseña debe tener al menos 6 caracteres.', 'danger');
        return;
      }

      customPassword = passResult.inputValue;
    }

    this.loading = true;
    this.companyService.resetSucursalPassword(id, customPassword).subscribe({
      next: async (response) => {
        this.loading = false;
        await this.confirmModal.alert(
          '✅ Contraseña Actualizada',
          `**Sucursal:** ${response.sucursal}\n**Código:** ${response.codigo}\n\n🔐 **Nueva Contraseña:** \`${response.nueva_password}\`\n\n⚠️ Guarde esta contraseña en un lugar seguro.`,
          'success'
        );
      },
      error: async (error) => {
        this.loading = false;
        await this.confirmModal.alert(
          'Error',
          error.error?.message || 'Error al cambiar la contraseña',
          'danger'
        );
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

  getEstadoTexto(estado: string): string {
    const textos: { [key: string]: string } = {
      pendiente: '⏳ Pendiente de pago',
      aprobada: '✅ Aprobada',
      rechazada: '❌ Rechazada',
      inactiva: '⚪ Inactiva',
      suspendida: '🔒 Suspendida',
      activa: '✅ Activa',
      bloqueada: '🚫 Bloqueada',
    };
    return textos[estado] || estado;
  }

  getPendingCompaniesCount(): number {
    return this.empresas.filter((e) => e.estado_empresa === 'pendiente').length;
  }

  showError(message: string): void {
    this.errorMessage = message;
    // Scroll suave al top para que vea el mensaje
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Auto dismiss después de 8 segundos (errores requieren más tiempo de lectura)
    setTimeout(() => (this.errorMessage = ''), 8000);
  }

  showSuccess(message: string): void {
    this.successMessage = message;
    // Scroll suave al top para que vea el mensaje
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Auto dismiss después de 4 segundos (éxitos son más rápidos)
    setTimeout(() => (this.successMessage = ''), 4000);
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

  getMontoActivacion(): string {
    if (this.billingData?.facturasPendientes && this.billingData.facturasPendientes.length > 0) {
      return this.billingData.facturasPendientes[0].monto;
    }
    return '50.00';
  }

  getPeriodoActivacion(): string {
    if (this.billingData?.facturasPendientes && this.billingData.facturasPendientes.length > 0) {
      return this.billingData.facturasPendientes[0].periodo;
    }
    return '';
  }

  tieneFacturasPendientes(): boolean {
    return !!(this.billingData?.facturasPendientes && this.billingData.facturasPendientes.length > 0);
  }
}
