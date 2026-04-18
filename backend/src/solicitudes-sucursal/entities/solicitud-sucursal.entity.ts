import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum EstadoSolicitud {
  PENDIENTE = 'pendiente',
  APROBADA = 'aprobada',
  RECHAZADA = 'rechazada',
}

@Entity('t_solicitudes_sucursal')
@Unique('uk_usuario_sucursal', ['id_usuario', 'id_sucursal'])
@Index('idx_codigo_sucursal', ['codigo_sucursal'])
@Index('idx_sucursal', ['id_sucursal'])
@Index('idx_estado', ['estado'])
@Index('idx_fecha', ['fecha_solicitud'])
export class SolicitudSucursal {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id_solicitud' })
  id_solicitud: number;

  @Column({ type: 'bigint', name: 'id_usuario' })
  id_usuario: number;

  @Column({ type: 'varchar', length: 20, name: 'codigo_sucursal' })
  codigo_sucursal: string;

  @Column({ type: 'bigint', name: 'id_sucursal' })
  id_sucursal: number;

  @Column({
    type: 'enum',
    enum: EstadoSolicitud,
    default: EstadoSolicitud.PENDIENTE,
    name: 'estado',
  })
  estado: EstadoSolicitud;

  @Column({
    type: 'text',
    nullable: true,
    name: 'mensaje_usuario',
    comment: 'Mensaje opcional del usuario',
  })
  mensaje_usuario: string;

  @Column({
    type: 'text',
    nullable: true,
    name: 'motivo_rechazo',
  })
  motivo_rechazo: string;

  @CreateDateColumn({
    type: 'datetime',
    name: 'fecha_solicitud',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha_solicitud: Date;

  @Column({
    type: 'datetime',
    nullable: true,
    name: 'fecha_respuesta',
  })
  fecha_respuesta: Date;

  @Column({
    type: 'bigint',
    nullable: true,
    name: 'respondido_por',
  })
  respondido_por: number;

  // Relaciones
  @ManyToOne(() => User)
  @JoinColumn({ name: 'id_usuario' })
  usuario: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'respondido_por' })
  respondedor: User;
}
