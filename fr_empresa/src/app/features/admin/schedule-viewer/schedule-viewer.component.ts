import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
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

interface SucursalHorario {
  sucursal: {
    id: number;
    nombre: string;
    codigo: string;
    empresa: string;
  };
  empleados: EmpleadoHorario[];
}

interface HorarioEditForm {
  turno: string;
  dias_laborales: boolean[];
  hora_entrada: string;
  hora_salida: string;
  minutos_tolerancia: number;
}

@Component({
  selector: 'app-schedule-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './schedule-viewer.component.html',
  styleUrls: ['./schedule-viewer.component.scss'],
})
export class ScheduleViewerComponent implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/employees/schedules`;
  private updateUrl = `${environment.apiUrl}/admin/employees`;

  horarios: SucursalHorario[] = [];
  loading = true;
  error = '';
  sucursalSeleccionada: number | 'todas' = 'todas';

  // Modal de edición
  showEditModal = false;
  empleadoEditando: EmpleadoHorario | null = null;
  sucursalActual: string = '';
  editForm: HorarioEditForm = {
    turno: 'mañana',
    dias_laborales: [false, true, true, true, true, true, false], // Dom-Sab (index 0=Dom)
    hora_entrada: '09:00',
    hora_salida: '18:00',
    minutos_tolerancia: 15,
  };
  saving = false;
  saveMessage = '';

  dias = [
    { num: 1, corto: 'Lun', largo: 'Lunes', index: 1 },
    { num: 2, corto: 'Mar', largo: 'Martes', index: 2 },
    { num: 3, corto: 'Mie', largo: 'Miércoles', index: 3 },
    { num: 4, corto: 'Jue', largo: 'Jueves', index: 4 },
    { num: 5, corto: 'Vie', largo: 'Viernes', index: 5 },
    { num: 6, corto: 'Sab', largo: 'Sábado', index: 6 },
    { num: 7, corto: 'Dom', largo: 'Domingo', index: 0 },
  ];

  turnos = [
    { value: 'mañana', label: '☀️ Mañana' },
    { value: 'tarde', label: '🌤️ Tarde' },
    { value: 'noche', label: '🌙 Noche' },
    { value: 'rotativo', label: '🔄 Rotativo' },
  ];

  ngOnInit(): void {
    this.loadHorarios();
  }

  loadHorarios(): void {
    this.loading = true;
    this.http.get<SucursalHorario[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.horarios = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar horarios:', err);
        this.error = 'Error al cargar los horarios';
        this.loading = false;
      },
    });
  }

  get sucursalesFiltradas(): SucursalHorario[] {
    if (this.sucursalSeleccionada === 'todas') {
      return this.horarios;
    }
    return this.horarios.filter((h) => h.sucursal.id === this.sucursalSeleccionada);
  }

  get totalEmpleados(): number {
    return this.horarios.reduce((acc, h) => acc + h.empleados.length, 0);
  }

  trabajaEnDia(empleado: EmpleadoHorario, numDia: number): boolean {
    return empleado.dias_laborales.includes(numDia);
  }

  getHorarioTexto(empleado: EmpleadoHorario, numDia: number): string {
    if (!this.trabajaEnDia(empleado, numDia)) {
      return '-';
    }
    const entrada = empleado.hora_entrada?.substring(0, 5) || '00:00';
    const salida = empleado.hora_salida?.substring(0, 5) || '00:00';
    return `${entrada}-${salida}`;
  }

  getTurnoClass(turno: string): string {
    switch (turno) {
      case 'mañana':
        return 'turno-manana';
      case 'tarde':
        return 'turno-tarde';
      case 'noche':
        return 'turno-noche';
      case 'rotativo':
        return 'turno-rotativo';
      default:
        return '';
    }
  }

  getTurnoLabel(turno: string): string {
    switch (turno) {
      case 'mañana':
        return '☀️ Mañana';
      case 'tarde':
        return '🌤️ Tarde';
      case 'noche':
        return '🌙 Noche';
      case 'rotativo':
        return '🔄 Rotativo';
      default:
        return turno;
    }
  }

  // ============ EDICIÓN ============

  abrirEdicion(empleado: EmpleadoHorario, nombreSucursal: string): void {
    this.empleadoEditando = empleado;
    this.sucursalActual = nombreSucursal;
    this.saveMessage = '';
    
    // Convertir dias_laborales a array de booleans (índice 0=Dom, 1=Lun, ..., 6=Sab)
    const diasBool = [false, false, false, false, false, false, false];
    empleado.dias_laborales.forEach((dia) => {
      if (dia === 7) {
        diasBool[0] = true; // Domingo
      } else {
        diasBool[dia] = true;
      }
    });

    this.editForm = {
      turno: empleado.turno || 'mañana',
      dias_laborales: diasBool,
      hora_entrada: empleado.hora_entrada?.substring(0, 5) || '09:00',
      hora_salida: empleado.hora_salida?.substring(0, 5) || '18:00',
      minutos_tolerancia: empleado.tolerancia || 15,
    };

    this.showEditModal = true;
  }

  cerrarEdicion(): void {
    this.showEditModal = false;
    this.empleadoEditando = null;
    this.saving = false;
  }

  toggleDiaEdicion(index: number): void {
    this.editForm.dias_laborales[index] = !this.editForm.dias_laborales[index];
  }

  guardarHorario(): void {
    if (!this.empleadoEditando) return;

    this.saving = true;
    this.saveMessage = '';

    // Convertir dias_laborales booleans a string "1,2,3,4,5"
    const diasNums: number[] = [];
    this.editForm.dias_laborales.forEach((activo, index) => {
      if (activo) {
        if (index === 0) {
          diasNums.push(7); // Domingo
        } else {
          diasNums.push(index);
        }
      }
    });

    const payload = {
      turno: this.editForm.turno,
      dias_laborales: diasNums.sort().join(','),
      hora_entrada_programada: this.editForm.hora_entrada + ':00',
      hora_salida_programada: this.editForm.hora_salida + ':00',
      minutos_tolerancia: Number(this.editForm.minutos_tolerancia),
    };

    this.http.patch(`${this.updateUrl}/${this.empleadoEditando.id}`, payload).subscribe({
      next: () => {
        this.saveMessage = '✅ Horario actualizado correctamente';
        this.saving = false;
        // Actualizar datos localmente
        if (this.empleadoEditando) {
          this.empleadoEditando.turno = this.editForm.turno;
          this.empleadoEditando.dias_laborales = diasNums;
          this.empleadoEditando.hora_entrada = this.editForm.hora_entrada + ':00';
          this.empleadoEditando.hora_salida = this.editForm.hora_salida + ':00';
          this.empleadoEditando.tolerancia = this.editForm.minutos_tolerancia;
        }
        // Cerrar después de 1.5s
        setTimeout(() => this.cerrarEdicion(), 1500);
      },
      error: (err) => {
        console.error('Error al guardar:', err);
        this.saveMessage = '❌ Error al guardar horario';
        this.saving = false;
      },
    });
  }
}

