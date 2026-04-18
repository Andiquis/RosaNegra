import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  UsuarioDisponible,
  SucursalDisponible,
  CreateEmpleadoDto,
  SucursalAsignacionInput,
} from '../employee-management.service';

@Component({
  selector: 'app-designar-empleado-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './designar-empleado-modal.component.html',
  styleUrls: ['./designar-empleado-modal.component.scss'],
})
export class DesignarEmpleadoModalComponent implements OnInit {
  @Input() usuario!: UsuarioDisponible;
  @Input() sucursalesDisponibles: SucursalDisponible[] = [];
  @Output() cerrar = new EventEmitter<void>();
  @Output() confirmar = new EventEmitter<CreateEmpleadoDto>();

  empleadoForm!: FormGroup;
  sucursalesSeleccionadas: Map<number, { selected: boolean; esResponsable: boolean }> = new Map();

  // Opciones para los selects
  tiposContrato = [
    { value: 'indefinido', label: 'Indefinido' },
    { value: 'plazo_fijo', label: 'Plazo Fijo' },
    { value: 'locacion', label: 'Locación de Servicios' },
    { value: 'practicas', label: 'Prácticas' },
  ];

  monedas = [
    { value: 'PEN', label: 'Soles (PEN)' },
    { value: 'USD', label: 'Dólares (USD)' },
    { value: 'EUR', label: 'Euros (EUR)' },
  ];

  turnos = [
    { value: 'mañana', label: 'Mañana' },
    { value: 'tarde', label: 'Tarde' },
    { value: 'noche', label: 'Noche' },
    { value: 'rotativo', label: 'Rotativo' },
  ];

  diasSemana = [
    { value: '1', label: 'Lun', checked: true },
    { value: '2', label: 'Mar', checked: true },
    { value: '3', label: 'Mie', checked: true },
    { value: '4', label: 'Jue', checked: true },
    { value: '5', label: 'Vie', checked: true },
    { value: '6', label: 'Sab', checked: false },
    { value: '7', label: 'Dom', checked: false },
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.initSucursales();
  }

  private initForm(): void {
    const today = new Date().toISOString().split('T')[0];

    this.empleadoForm = this.fb.group({
      // Información laboral
      cargo: ['', [Validators.required, Validators.maxLength(100)]],
      departamento: ['', [Validators.maxLength(100)]],
      tipo_contrato: ['plazo_fijo', Validators.required],
      fecha_contratacion: [today, Validators.required],
      // Remuneración
      salario: [null, [Validators.min(0)]],
      moneda: ['PEN'],
      comision_porcentaje: [0, [Validators.min(0), Validators.max(100)]],
      // Horario
      turno: ['mañana'],
      hora_entrada_programada: ['09:00'],
      hora_salida_programada: ['18:00'],
      minutos_tolerancia: [15, [Validators.min(0), Validators.max(60)]],
      horario_general: [''],
    });
  }

  private initSucursales(): void {
    // Filtrar sucursales de la misma empresa del usuario
    const sucursalesEmpresa = this.sucursalesDisponibles.filter(
      (s) => s.nombre_empresa === this.usuario.nombre_empresa
    );
    
    sucursalesEmpresa.forEach((sucursal) => {
      this.sucursalesSeleccionadas.set(sucursal.id_sucursal, {
        selected: false,
        esResponsable: false,
      });
    });
  }

  getSucursalesEmpresa(): SucursalDisponible[] {
    return this.sucursalesDisponibles.filter(
      (s) => s.nombre_empresa === this.usuario.nombre_empresa
    );
  }

  toggleSucursal(id: number): void {
    const current = this.sucursalesSeleccionadas.get(id);
    if (current) {
      current.selected = !current.selected;
      if (!current.selected) {
        current.esResponsable = false;
      }
    }
  }

  toggleResponsable(id: number): void {
    const current = this.sucursalesSeleccionadas.get(id);
    if (current && current.selected) {
      current.esResponsable = !current.esResponsable;
    }
  }

  isSucursalSelected(id: number): boolean {
    return this.sucursalesSeleccionadas.get(id)?.selected || false;
  }

  isResponsable(id: number): boolean {
    return this.sucursalesSeleccionadas.get(id)?.esResponsable || false;
  }

  toggleDia(index: number): void {
    this.diasSemana[index].checked = !this.diasSemana[index].checked;
  }

  getDiasLaboralesString(): string {
    return this.diasSemana
      .filter((d) => d.checked)
      .map((d) => d.value)
      .join(',');
  }

  onCancelar(): void {
    this.cerrar.emit();
  }

  onConfirmar(): void {
    if (this.empleadoForm.invalid) {
      this.empleadoForm.markAllAsTouched();
      return;
    }

    const formValue = this.empleadoForm.value;

    // Construir array de sucursales seleccionadas
    const sucursales: SucursalAsignacionInput[] = [];
    this.sucursalesSeleccionadas.forEach((value, key) => {
      if (value.selected) {
        sucursales.push({
          id_sucursal: Number(key), // Asegurar que es número
          es_responsable: value.esResponsable,
        });
      }
    });

    const dto: CreateEmpleadoDto = {
      id_usuario: Number(this.usuario.id), // Asegurar que es número
      // Información laboral
      cargo: formValue.cargo,
      departamento: formValue.departamento || undefined,
      tipo_contrato: formValue.tipo_contrato,
      fecha_contratacion: formValue.fecha_contratacion,
      // Remuneración
      salario: formValue.salario ? Number(formValue.salario) : undefined,
      moneda: formValue.moneda,
      comision_porcentaje: formValue.comision_porcentaje ? Number(formValue.comision_porcentaje) : undefined,
      // Horario
      turno: formValue.turno,
      dias_laborales: this.getDiasLaboralesString(),
      hora_entrada_programada: formValue.hora_entrada_programada,
      hora_salida_programada: formValue.hora_salida_programada,
      minutos_tolerancia: formValue.minutos_tolerancia ? Number(formValue.minutos_tolerancia) : undefined,
      horario_general: formValue.horario_general || undefined,
      // Sucursales
      sucursales: sucursales.length > 0 ? sucursales : undefined,
    };

    this.confirmar.emit(dto);
  }

  // Helper para mostrar errores
  hasError(field: string, error: string): boolean {
    const control = this.empleadoForm.get(field);
    return control ? control.hasError(error) && control.touched : false;
  }
}
