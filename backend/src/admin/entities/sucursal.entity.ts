import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Empresa } from './empresa.entity';
import { User } from '../../users/entities/user.entity';

export enum EstadoSucursal {
  ACTIVA = 'activa',
  INACTIVA = 'inactiva',
  BLOQUEADA = 'bloqueada',
}
 
@Entity('t_sucursales')
export class Sucursal {
  @PrimaryGeneratedColumn({ name: 'id_sucursal', type: 'bigint' })
  id_sucursal: number;

  @Column({ name: 'id_empresa', type: 'bigint' })
  id_empresa: number;

  @Column({
    name: 'codigo_sucursal',
    type: 'varchar',
    length: 20,
    unique: true,
  })
  codigo_sucursal: string;

  @Column({ name: 'nombre_sucursal', type: 'varchar', length: 150 })
  nombre_sucursal: string;

  @Column({ name: 'direccion_sucursal', type: 'text', nullable: true })
  direccion_sucursal: string;

  @Column({
    name: 'telefono_sucursal',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  telefono_sucursal: string;

  @Column({
    name: 'email_sucursal',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  email_sucursal: string;

  @Column({
    name: 'ciudad_sucursal',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  ciudad_sucursal: string;

  @Column({
    name: 'departamento_sucursal',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  departamento_sucursal: string;

  @Column({
    name: 'pais_sucursal',
    type: 'varchar',
    length: 100,
    default: 'Perú',
  })
  pais_sucursal: string;

  @Column({
    name: 'latitud',
    type: 'decimal',
    precision: 10,
    scale: 8,
    nullable: true,
  })
  latitud: number;

  @Column({
    name: 'longitud',
    type: 'decimal',
    precision: 11,
    scale: 8,
    nullable: true,
  })
  longitud: number;

  @Column({ name: 'password_sucursal', type: 'varchar', length: 255 })
  password_sucursal: string;

  @Column({ name: 'primer_cambio_password', type: 'boolean', default: true })
  primer_cambio_password: boolean;

  @Column({
    name: 'estado_sucursal',
    type: 'enum',
    enum: EstadoSucursal,
    default: EstadoSucursal.ACTIVA,
  })
  estado_sucursal: EstadoSucursal;

  @Column({ name: 'es_matriz', type: 'boolean', default: false })
  es_matriz: boolean;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fecha_creacion: Date;

  @UpdateDateColumn({ name: 'fecha_modificacion' })
  fecha_modificacion: Date;

  @Column({ name: 'creado_por', type: 'bigint', nullable: true })
  creado_por: number;

  // Relaciones
  @ManyToOne(() => Empresa, (empresa) => empresa.sucursales)
  @JoinColumn({ name: 'id_empresa' })
  empresa: Empresa;

  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'creado_por' })
  creador: User;
}
