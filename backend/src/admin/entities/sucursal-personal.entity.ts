import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Personal } from './personal.entity';
import { Sucursal } from './sucursal.entity';

export enum EstadoAsignacion {
  ACTIVO = 'activo',
  INACTIVO = 'inactivo',
}

@Entity('t_sucursal_personal')
export class SucursalPersonal {
  @PrimaryColumn({ name: 'id_sucursal', type: 'bigint' })
  id_sucursal: number;

  @PrimaryColumn({ name: 'id_personal', type: 'int' })
  id_personal: number;

  @CreateDateColumn({ name: 'fecha_asignacion' })
  fecha_asignacion: Date;

  @Column({ name: 'fecha_desasignacion', type: 'datetime', nullable: true })
  fecha_desasignacion: Date;

  @Column({
    name: 'estado_asignacion',
    type: 'enum',
    enum: EstadoAsignacion,
    default: EstadoAsignacion.ACTIVO,
  })
  estado_asignacion: EstadoAsignacion;

  @Column({ name: 'es_responsable', type: 'tinyint', default: 0 })
  es_responsable: boolean;

  // Relaciones
  @ManyToOne(() => Sucursal, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_sucursal' })
  sucursal: Sucursal;

  @ManyToOne(() => Personal, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_personal' })
  personal: Personal;
}
