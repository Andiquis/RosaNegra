import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Sucursal } from './sucursal.entity';

export enum EstadoEmpresa {
  PENDIENTE = 'pendiente',
  APROBADA = 'aprobada',
  ACTIVA = 'activa',
  RECHAZADA = 'rechazada',
  INACTIVA = 'inactiva',
  SUSPENDIDA = 'suspendida',
  BLOQUEADA = 'bloqueada',
}

@Entity('t_empresas')
export class Empresa {
  @PrimaryGeneratedColumn({ name: 'id_empresa', type: 'bigint' })
  id_empresa: number;

  @Column({ name: 'id_usuario', type: 'bigint' })
  id_usuario: number;

  @Column({
    name: 'codigo_de_empresa',
    type: 'varchar',
    length: 50,
    unique: true,
  })
  codigo_de_empresa: string;

  @Column({ name: 'nombre_empresa', type: 'varchar', length: 200 })
  nombre_empresa: string;

  @Column({
    name: 'ruc_empresa',
    type: 'varchar',
    length: 20,
    unique: true,
    nullable: true,
  })
  ruc_empresa: string;

  @Column({
    name: 'razon_social',
    type: 'varchar',
    length: 300,
    nullable: true,
  })
  razon_social: string;

  @Column({
    name: 'telefono_empresa',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  telefono_empresa: string;

  @Column({
    name: 'email_empresa',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  email_empresa: string;

  @Column({ name: 'direccion_empresa', type: 'text', nullable: true })
  direccion_empresa: string;

  @Column({
    name: 'rubro_empresa',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  rubro_empresa: string;

  @Column({
    name: 'estado_empresa',
    type: 'enum',
    enum: EstadoEmpresa,
    default: EstadoEmpresa.PENDIENTE,
  })
  estado_empresa: EstadoEmpresa;

  @CreateDateColumn({ name: 'fecha_registro' })
  fecha_registro: Date;

  @Column({ name: 'fecha_aprobacion', type: 'datetime', nullable: true })
  fecha_aprobacion: Date;

  @UpdateDateColumn({ name: 'fecha_modificacion' })
  fecha_modificacion: Date;

  @Column({ name: 'logo_url', type: 'varchar', length: 500, nullable: true })
  logo_url: string;

  @Column({ name: 'sitio_web', type: 'varchar', length: 255, nullable: true })
  sitio_web: string;

  // Relaciones
  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'id_usuario' })
  usuario: User;

  @OneToMany(() => Sucursal, (sucursal) => sucursal.empresa)
  sucursales: Sucursal[];
}
