import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CompanyAuthService, CompanyProfile } from '../../../core/services/company-auth.service';
import { ConfirmationModalService } from '../../../shared/services/confirmation-modal.service';
import { environment } from '../../../../environments/environment';

interface EmpleadoHorario {
  id: number;
  codigo: string;
  nombre: string;
  cargo: string;
  foto_url: string | null;
  es_responsable: boolean;
  turno: string;
  dias_laborales: number[];
  hora_entrada: string;
  hora_salida: string;
  tolerancia: number;
}

interface AsistenciaInfo {
  id: number;
  hora_entrada: string | null;
  hora_salida: string | null;
  minutos_tardanza: number;
  horas_trabajadas: number | null;
  estado: string;
}

interface EmpleadoAsistencia {
  id: number;
  codigo: string;
  nombre: string;
  foto_url: string | null;
  cargo: string;
  hora_entrada_programada: string | null;
  hora_salida_programada: string | null;
  asistencia: AsistenciaInfo | null;
}

@Component({
  selector: 'app-company-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './company-dashboard.component.html',
  styleUrls: ['./company-dashboard.component.scss'],
})
export class CompanyDashboardComponent implements OnInit {
  private confirmModal = inject(ConfirmationModalService);
  private http = inject(HttpClient);

  company: CompanyProfile | null = null;
  loading = true;

  // Horarios
  empleados: EmpleadoHorario[] = [];
  loadingSchedules = false;
  
  // Asistencias
  asistencias: EmpleadoAsistencia[] = [];
  loadingAsistencias = false;
  procesandoAsistencia = false;

  // Mobile menu
  menuOpen = false;

  activeTab: 'info' | 'schedules' | 'attendance' = 'attendance';

  dias = [
    { num: 1, corto: 'Lun', largo: 'Lunes' },
    { num: 2, corto: 'Mar', largo: 'Martes' },
    { num: 3, corto: 'Mie', largo: 'Miércoles' },
    { num: 4, corto: 'Jue', largo: 'Jueves' },
    { num: 5, corto: 'Vie', largo: 'Viernes' },
    { num: 6, corto: 'Sab', largo: 'Sábado' },
    { num: 7, corto: 'Dom', largo: 'Domingo' },
  ];

  constructor(private companyAuthService: CompanyAuthService, private router: Router) {}

  ngOnInit(): void {
    console.log('🏢 [CompanyDashboardComponent] Inicializando...');
    this.loadCompanyProfile();
  }

  loadCompanyProfile(): void {
    this.loading = true;

    this.companyAuthService.getCompanyProfile().subscribe({
      next: (profile) => {
        console.log('✅ [CompanyDashboardComponent] Perfil cargado:', profile);
        this.company = profile;
        this.loading = false;
        this.loadSchedules();
        this.loadAsistencias();
      },
      error: (error) => {
        console.error('❌ [CompanyDashboardComponent] Error cargando perfil:', error);
        this.loading = false;
        if (error.status === 401) {
          this.router.navigate(['/company-login']);
        }
      },
    });
  }

  loadSchedules(): void {
    this.loadingSchedules = true;
    this.http.get<EmpleadoHorario[]>(`${environment.apiUrl}/company-auth/schedules`).subscribe({
      next: (data) => {
        this.empleados = data;
        this.loadingSchedules = false;
      },
      error: (err) => {
        console.error('Error cargando horarios:', err);
        this.loadingSchedules = false;
      },
    });
  }

  // ============================================================
  // ASISTENCIAS
  // ============================================================

  loadAsistencias(): void {
    this.loadingAsistencias = true;
    this.http.get<EmpleadoAsistencia[]>(`${environment.apiUrl}/company-auth/asistencias`).subscribe({
      next: (data) => {
        this.asistencias = data;
        this.loadingAsistencias = false;
      },
      error: (err) => {
        console.error('Error cargando asistencias:', err);
        this.loadingAsistencias = false;
      },
    });
  }

  async marcarEntrada(empleado: EmpleadoAsistencia): Promise<void> {
    const result = await this.confirmModal.confirm({
      type: 'confirm',
      title: 'Marcar Entrada',
      message: `¿Confirmar entrada para ${empleado.nombre}?`,
      icon: 'fas fa-sign-in-alt',
      confirmButton: { text: 'Marcar Entrada', type: 'primary', icon: 'fas fa-check' },
      cancelButton: { text: 'Cancelar', type: 'secondary' },
    });

    if (!result.confirmed) return;

    this.procesandoAsistencia = true;
    this.http.post(`${environment.apiUrl}/company-auth/asistencias/entrada`, { id_personal: empleado.id }).subscribe({
      next: (res: any) => {
        this.confirmModal.alert(
          '¡Entrada Registrada!',
          res.minutos_tardanza > 0 
            ? `Entrada a las ${res.hora_entrada?.substring(0,5)}. Tardanza: ${res.minutos_tardanza} min.`
            : `Entrada a las ${res.hora_entrada?.substring(0,5)}. ¡A tiempo!`,
          'success'
        );
        this.loadAsistencias();
        this.procesandoAsistencia = false;
      },
      error: (err) => {
        this.confirmModal.alert(
          'Error',
          err.error?.message || 'No se pudo registrar la entrada',
          'danger'
        );
        this.procesandoAsistencia = false;
      },
    });
  }

  async marcarSalida(empleado: EmpleadoAsistencia): Promise<void> {
    const result = await this.confirmModal.confirm({
      type: 'confirm',
      title: 'Marcar Salida',
      message: `¿Confirmar salida para ${empleado.nombre}?`,
      icon: 'fas fa-sign-out-alt',
      confirmButton: { text: 'Marcar Salida', type: 'primary', icon: 'fas fa-check' },
      cancelButton: { text: 'Cancelar', type: 'secondary' },
    });

    if (!result.confirmed) return;

    this.procesandoAsistencia = true;
    this.http.post(`${environment.apiUrl}/company-auth/asistencias/salida`, { id_personal: empleado.id }).subscribe({
      next: (res: any) => {
        this.confirmModal.alert(
          '¡Salida Registrada!',
          `Salida a las ${res.hora_salida?.substring(0,5)}. Horas trabajadas: ${res.horas_trabajadas}h`,
          'success'
        );
        this.loadAsistencias();
        this.procesandoAsistencia = false;
      },
      error: (err) => {
        this.confirmModal.alert(
          'Error',
          err.error?.message || 'No se pudo registrar la salida',
          'danger'
        );
        this.procesandoAsistencia = false;
      },
    });
  }

  getEstadoAsistencia(emp: EmpleadoAsistencia): string {
    if (!emp.asistencia) return 'sin_marcar';
    if (emp.asistencia.hora_salida) return 'completo';
    return 'en_curso';
  }

  getEstadoLabel(emp: EmpleadoAsistencia): string {
    const estado = this.getEstadoAsistencia(emp);
    switch (estado) {
      case 'sin_marcar': return 'Sin marcar';
      case 'en_curso': return 'En turno';
      case 'completo': return 'Completo';
      default: return '';
    }
  }

  // ============================================================
  // HORARIOS
  // ============================================================

  trabajaEnDia(empleado: EmpleadoHorario, numDia: number): boolean {
    return empleado.dias_laborales.includes(numDia);
  }

  getHorarioTexto(empleado: EmpleadoHorario, numDia: number): string {
    if (!this.trabajaEnDia(empleado, numDia)) return '-';
    const entrada = empleado.hora_entrada?.substring(0, 5) || '00:00';
    const salida = empleado.hora_salida?.substring(0, 5) || '00:00';
    return `${entrada}-${salida}`;
  }

  getTurnoLabel(turno: string): string {
    switch (turno) {
      case 'mañana': return '☀️ Mañana';
      case 'tarde': return '🌤️ Tarde';
      case 'noche': return '🌙 Noche';
      case 'rotativo': return '🔄 Rotativo';
      default: return turno;
    }
  }

  getTurnoClass(turno: string): string {
    switch (turno) {
      case 'mañana': return 'turno-manana';
      case 'tarde': return 'turno-tarde';
      case 'noche': return 'turno-noche';
      case 'rotativo': return 'turno-rotativo';
      default: return '';
    }
  }

  async logout(): Promise<void> {
    const result = await this.confirmModal.confirm({
      type: 'warning',
      title: 'Cerrar Sesión',
      message: '¿Estás seguro de que deseas cerrar sesión?',
      icon: 'fas fa-sign-out-alt',
      confirmButton: { text: 'Sí, cerrar sesión', type: 'warning', icon: 'fas fa-sign-out-alt' },
      cancelButton: { text: 'Cancelar', type: 'secondary' },
    });

    if (!result.confirmed) return;

    console.log('🚪 [CompanyDashboardComponent] Cerrando sesión...');
    this.companyAuthService.logout().subscribe({
      next: () => {
        console.log('✅ [CompanyDashboardComponent] Sesión cerrada');
      },
      error: (error) => {
        console.error('❌ [CompanyDashboardComponent] Error cerrando sesión:', error);
      },
    });
  }
}
