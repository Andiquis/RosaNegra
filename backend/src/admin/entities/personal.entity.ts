import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Empresa } from './empresa.entity';

export enum EstadoPersonal {
  ACTIVO = 'activo',
  INACTIVO = 'inactivo',
  LICENCIA = 'licencia',
  SUSPENDIDO = 'suspendido',
}

export enum TurnoPersonal {
  MANANA = 'mañana',
  TARDE = 'tarde',
  NOCHE = 'noche',
  ROTATIVO = 'rotativo',
}

export enum TipoContrato {
  INDEFINIDO = 'indefinido',
  PLAZO_FIJO = 'plazo_fijo',
  LOCACION = 'locacion',
  PRACTICAS = 'practicas',
}

export enum MonedaSalario {
  PEN = 'PEN',
  USD = 'USD',
  EUR = 'EUR',
}

@Entity('t_personal')
export class Personal {
  @PrimaryGeneratedColumn({ name: 'id_personal' })
  id_personal: number;

  @Column({ name: 'id_usuario', type: 'bigint' })
  id_usuario: number;

  @Column({ name: 'id_empresa', type: 'bigint', nullable: true })
  id_empresa: number;

  @Column({ name: 'codigo_empleado', length: 20, nullable: true, unique: true })
  codigo_empleado: string;

  @Column({ length: 100, nullable: true })
  cargo: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  departamento: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  salario: number | null;

  @Column({
    type: 'enum',
    enum: MonedaSalario,
    default: MonedaSalario.PEN,
  })
  moneda: MonedaSalario;

  @Column({
    name: 'comision_porcentaje',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  comision_porcentaje: number;

  @Column({
    type: 'enum',
    enum: TurnoPersonal,
    default: TurnoPersonal.MANANA,
  })
  turno: TurnoPersonal;

  @Column({ name: 'dias_laborales', length: 20, default: '1,2,3,4,5' })
  dias_laborales: string;

  @Column({ name: 'hora_entrada_programada', type: 'time', default: '09:00:00' })
  hora_entrada_programada: string;

  @Column({ name: 'hora_salida_programada', type: 'time', default: '18:00:00' })
  hora_salida_programada: string;

  @Column({ name: 'minutos_tolerancia', type: 'int', default: 15 })
  minutos_tolerancia: number;

  @Column({ type: 'varchar', name: 'horario_general', length: 100, nullable: true })
  horario_general: string | null;

  @Column({
    name: 'tipo_contrato',
    type: 'enum',
    enum: TipoContrato,
    default: TipoContrato.PLAZO_FIJO,
  })
  tipo_contrato: TipoContrato;

  @Column({ name: 'fecha_contratacion', type: 'date', nullable: true })
  fecha_contratacion: Date;

  @Column({ name: 'fecha_cese', type: 'date', nullable: true })
  fecha_cese: Date;

  @Column({ name: 'motivo_cese', type: 'text', nullable: true })
  motivo_cese: string;

  @Column({
    name: 'estado_personal',
    type: 'enum',
    enum: EstadoPersonal,
    default: EstadoPersonal.ACTIVO,
  })
  estado_personal: EstadoPersonal;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ name: 'fecha_modificacion' })
  fecha_modificacion: Date;

  // Relaciones
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: User;

  @ManyToOne(() => Empresa, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_empresa' })
  empresa: Empresa;
}
