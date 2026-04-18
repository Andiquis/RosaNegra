import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

export enum CompanyStatus {
  ACTIVE = 'activa',
  INACTIVE = 'inactiva',
  BLOCKED = 'bloqueada',
}

@Entity('t_sucursales')
@Index(['codigoSucursal'], { unique: true })
@Index(['idEmpresa'])
@Index(['estadoSucursal'])
@Index(['ciudadSucursal', 'departamentoSucursal'])
@Index(['idEmpresa', 'estadoSucursal'])
export class Company {
  @PrimaryGeneratedColumn({ name: 'id_sucursal', type: 'bigint' })
  id: string;

  @Column({ name: 'id_empresa', type: 'bigint' })
  idEmpresa: string;

  @Column({
    name: 'codigo_sucursal',
    type: 'varchar',
    length: 20,
    unique: true,
  })
  codigoSucursal: string;

  @Column({ name: 'nombre_sucursal', type: 'varchar', length: 150 })
  nombreSucursal: string;

  @Column({ name: 'direccion_sucursal', type: 'text', nullable: true })
  direccionSucursal: string;

  @Column({
    name: 'telefono_sucursal',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  telefonoSucursal: string;

  @Column({
    name: 'email_sucursal',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  emailSucursal: string;

  @Column({
    name: 'ciudad_sucursal',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  ciudadSucursal: string;

  @Column({
    name: 'departamento_sucursal',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  departamentoSucursal: string;

  @Column({
    name: 'pais_sucursal',
    type: 'varchar',
    length: 100,
    default: 'Perú',
  })
  paisSucursal: string;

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

  // Credenciales independientes
  @Column({ name: 'password_sucursal', type: 'varchar', length: 255 })
  passwordSucursal: string;

  @Column({ name: 'primer_cambio_password', type: 'boolean', default: true })
  primerCambioPassword: boolean;

  // Estado y auditoría
  @Column({
    name: 'estado_sucursal',
    type: 'enum',
    enum: CompanyStatus,
    default: CompanyStatus.ACTIVE,
  })
  estadoSucursal: CompanyStatus;

  @Column({ name: 'es_matriz', type: 'boolean', default: false })
  esMatriz: boolean;

  @CreateDateColumn({ name: 'fecha_creacion', type: 'datetime' })
  fechaCreacion: Date;

  @UpdateDateColumn({ name: 'fecha_modificacion', type: 'datetime' })
  fechaModificacion: Date;

  @Column({ name: 'creado_por', type: 'bigint', nullable: true })
  creadoPor: string;
}
