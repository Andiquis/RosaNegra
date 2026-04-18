import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  EmployeeManagementService,
  UsuarioDisponible,
  Empleado,
  SucursalDisponible,
  CreateEmpleadoDto,
} from './employee-management.service';
import { ConfirmationModalService } from '../../../shared/services/confirmation-modal.service';
import { DesignarEmpleadoModalComponent } from './designar-empleado-modal/designar-empleado-modal.component';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, FormsModule, DesignarEmpleadoModalComponent],
  templateUrl: './employee-management.component.html',
  styleUrls: ['./employee-management.component.scss'],
})
export class EmployeeManagementComponent implements OnInit {
  private employeeService = inject(EmployeeManagementService);
  private confirmModal = inject(ConfirmationModalService);

  // Pestañas
  activeTab: 'usuarios' | 'empleados' | 'asignaciones' = 'usuarios';

  // Datos
  usuariosDisponibles: UsuarioDisponible[] = [];
  empleados: Empleado[] = [];
  sucursales: SucursalDisponible[] = [];

  // Estados de carga
  loadingUsuarios = false;
  loadingEmpleados = false;
  loadingSucursales = false;

  // Modal de Designación
  showDesignarModal = false;
  usuarioSeleccionado: UsuarioDisponible | null = null;

  // Filtros
  searchTerm = '';
  filtroEstado: 'todos' | 'activo' | 'inactivo' = 'todos';

  // Estadísticas
  stats = {
    usuariosDisponibles: 0,
    empleadosActivos: 0,
    empleadosInactivos: 0,
    totalEmpleados: 0,
  };

  ngOnInit(): void {
    this.loadSucursales();
    this.setActiveTab('usuarios');
  }

  setActiveTab(tab: 'usuarios' | 'empleados' | 'asignaciones'): void {
    this.activeTab = tab;
    if (tab === 'usuarios') {
      this.loadUsuariosDisponibles();
    } else if (tab === 'empleados') {
      this.loadEmpleados();
    } else if (tab === 'asignaciones') {
      this.loadEmpleados(); // Usamos mismos datos
    }
  }

  loadUsuariosDisponibles(): void {
    this.loadingUsuarios = true;
    this.employeeService.getUsuariosDisponibles().subscribe({
      next: (data) => {
        this.usuariosDisponibles = data;
        this.stats.usuariosDisponibles = data.length;
        this.loadingUsuarios = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.loadingUsuarios = false;
      },
    });
  }

  loadEmpleados(): void {
    this.loadingEmpleados = true;
    this.employeeService.getEmpleados().subscribe({
      next: (data) => {
        this.empleados = data;
        this.calcularEstadisticas();
        this.loadingEmpleados = false;
      },
      error: (error) => {
        console.error('Error al cargar empleados:', error);
        this.loadingEmpleados = false;
      },
    });
  }

  loadSucursales(): void {
    this.loadingSucursales = true;
    this.employeeService.getSucursalesDisponibles().subscribe({
      next: (data) => {
        this.sucursales = data;
        this.loadingSucursales = false;
      },
      error: (error) => {
        console.error('Error al cargar sucursales:', error);
        this.loadingSucursales = false;
      },
    });
  }

  calcularEstadisticas(): void {
    this.stats.totalEmpleados = this.empleados.length;
    this.stats.empleadosActivos = this.empleados.filter(
      (e) => e.estado_personal === 'activo'
    ).length;
    this.stats.empleadosInactivos = this.empleados.filter(
      (e) => e.estado_personal === 'inactivo'
    ).length;
  }

  get usuariosFiltrados(): UsuarioDisponible[] {
    if (!this.searchTerm) return this.usuariosDisponibles;
    const term = this.searchTerm.toLowerCase();
    return this.usuariosDisponibles.filter(
      (u) =>
        u.nombre?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.nombre_empresa?.toLowerCase().includes(term)
    );
  }

  get empleadosFiltrados(): Empleado[] {
    let resultado = this.empleados;

    if (this.filtroEstado !== 'todos') {
      resultado = resultado.filter((e) => e.estado_personal === this.filtroEstado);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      resultado = resultado.filter(
        (e) =>
          e.nombre_user?.toLowerCase().includes(term) ||
          e.email_user?.toLowerCase().includes(term) ||
          e.cargo?.toLowerCase().includes(term) ||
          e.nombre_empresa?.toLowerCase().includes(term)
      );
    }

    return resultado;
  }

  // ========================================================
  // ACCIONES
  // ========================================================

  /**
   * Abre el modal para designar a un usuario como empleado
   */
  abrirModalDesignar(usuario: UsuarioDisponible): void {
    this.usuarioSeleccionado = usuario;
    this.showDesignarModal = true;
  }

  /**
   * Cierra el modal de designación
   */
  cerrarModalDesignar(): void {
    this.showDesignarModal = false;
    this.usuarioSeleccionado = null;
  }

  /**
   * Procesa la confirmación del modal y crea el empleado
   */
  onDesignarConfirmado(dto: CreateEmpleadoDto): void {
    this.employeeService.crearEmpleado(dto).subscribe({
      next: async (response) => {
        this.cerrarModalDesignar();
        await this.confirmModal.alert(
          '¡Empleado Creado!',
          response.message || 'El empleado fue creado exitosamente.',
          'success'
        );
        this.loadUsuariosDisponibles();
        this.loadEmpleados();
      },
      error: async (error) => {
        console.error('Error al crear empleado:', error);
        await this.confirmModal.alert(
          'Error',
          error.error?.message || 'Error al crear el empleado',
          'danger'
        );
      },
    });
  }

  async asignarSucursal(empleado: Empleado): Promise<void> {
    if (this.sucursales.length === 0) {
      await this.confirmModal.alert('Sin Sucursales', 'No hay sucursales disponibles.', 'warning');
      return;
    }

    const sucursalOptions = this.sucursales.map(
      (s) => `${s.id_sucursal}: ${s.nombre_sucursal}`
    );

    const result = await this.confirmModal.prompt({
      title: 'Asignar a Sucursal',
      message: `Empleado: <strong>${empleado.nombre_user}</strong><br><br>` +
        `Sucursales disponibles:<br>${sucursalOptions.map(o => `• ${o}`).join('<br>')}`,
      icon: 'fas fa-building',
      inputLabel: 'ID de Sucursal',
      inputPlaceholder: 'Ingresa el ID',
      inputType: 'number',
      confirmButton: { text: 'Asignar', type: 'primary', icon: 'fas fa-link' },
    });

    if (!result.confirmed || !result.inputValue) return;

    this.employeeService.asignarASucursal(empleado.id_personal, {
      id_sucursal: parseInt(result.inputValue),
    }).subscribe({
      next: async () => {
        await this.confirmModal.alert('Asignado', 'Empleado asignado a la sucursal.', 'success');
        this.loadEmpleados();
      },
      error: async (error) => {
        await this.confirmModal.alert('Error', error.error?.message || 'Error al asignar', 'danger');
      },
    });
  }

  async desactivarEmpleado(empleado: Empleado): Promise<void> {
    const result = await this.confirmModal.confirm({
      type: 'danger',
      title: 'Desactivar Empleado',
      message: `¿Estás seguro de desactivar a <strong>${empleado.nombre_user}</strong>?<br><br>Esto también lo desasignará de todas las sucursales.`,
      icon: 'fas fa-user-slash',
      confirmButton: { text: 'Desactivar', type: 'danger', icon: 'fas fa-ban' },
    });

    if (!result.confirmed) return;

    this.employeeService.desactivarEmpleado(empleado.id_personal).subscribe({
      next: async () => {
        await this.confirmModal.alert('Desactivado', 'Empleado desactivado correctamente.', 'success');
        this.loadEmpleados();
      },
      error: async (error) => {
        await this.confirmModal.alert('Error', error.error?.message || 'Error al desactivar', 'danger');
      },
    });
  }

  // ========================================================
  // HELPERS
  // ========================================================

  getEstadoBadgeClass(estado: string): string {
    switch (estado) {
      case 'activo':
        return 'badge-success';
      case 'inactivo':
        return 'badge-danger';
      case 'licencia':
        return 'badge-warning';
      case 'suspendido':
        return 'badge-secondary';
      default:
        return 'badge-secondary';
    }
  }

  formatearFecha(fecha: string | Date): string {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatearSalario(salario: number | null, moneda: string): string {
    if (!salario) return '-';
    const simbolo = moneda === 'PEN' ? 'S/' : moneda === 'USD' ? '$' : '€';
    return `${simbolo} ${salario.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;
  }
}
