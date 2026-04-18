import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

export enum TipoEvento {
  ASISTENCIA = 'asistencia',
  AUSENCIA = 'ausencia',
  VACACION = 'vacacion',
  PERMISO = 'permiso',
  INCAPACIDAD = 'incapacidad',
  FERIADO = 'feriado',
  SUSPENSION = 'suspension',
}

export enum EstadoAsistencia {
  PROGRAMADO = 'programado',
  PRESENTE = 'presente',
  TARDANZA = 'tardanza',
  FALTA = 'falta',
  JUSTIFICADO = 'justificado',
  APROBADO = 'aprobado',
  RECHAZADO = 'rechazado',
}

@Entity('t_asistencia')
export class Asistencia {
  @PrimaryGeneratedColumn({ name: 'id_asistencia', type: 'bigint' })
  id: number;

  @Column({ name: 'id_personal', type: 'int' })
  idPersonal: number;

  @Column({ name: 'id_sucursal', type: 'bigint', nullable: true })
  idSucursal: number | null;

  @Column({ name: 'fecha', type: 'date' })
  fecha: Date;

  @Column({
    name: 'tipo_evento',
    type: 'enum',
    enum: TipoEvento,
    default: TipoEvento.ASISTENCIA,
  })
  tipoEvento: TipoEvento;

  @Column({ name: 'hora_entrada_programada', type: 'time', nullable: true })
  horaEntradaProgramada: string | null;

  @Column({ name: 'hora_salida_programada', type: 'time', nullable: true })
  horaSalidaProgramada: string | null;

  @Column({ name: 'hora_entrada_real', type: 'time', nullable: true })
  horaEntradaReal: string | null;

  @Column({ name: 'hora_salida_real', type: 'time', nullable: true })
  horaSalidaReal: string | null;

  @Column({ name: 'minutos_tardanza', type: 'int', default: 0 })
  minutosTardanza: number;

  @Column({ name: 'minutos_extra', type: 'int', default: 0 })
  minutosExtra: number;

  @Column({ name: 'horas_trabajadas', type: 'decimal', precision: 4, scale: 2, nullable: true })
  horasTrabajadas: number | null;

  @Column({ name: 'justificacion', type: 'text', nullable: true })
  justificacion: string | null;

  @Column({ name: 'observaciones', type: 'text', nullable: true })
  observaciones: string | null;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoAsistencia,
    default: EstadoAsistencia.PROGRAMADO,
  })
  estado: EstadoAsistencia;

  @Column({ name: 'aprobado_por', type: 'bigint', nullable: true })
  aprobadoPor: number | null;

  @Column({
    name: 'fecha_registro',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaRegistro: Date;

  @Column({
    name: 'fecha_modificacion',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  fechaModificacion: Date;
}
