import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Factura } from './factura.entity';

export enum OrigenPago {
  CULQI = 'culqi',
  SIMULACION = 'simulacion',
}

@Entity('t_pagos')
export class Pago {
  @PrimaryGeneratedColumn({ name: 'id_pago', type: 'bigint' })
  id_pago: number;

  @Column({ name: 'factura_id', type: 'bigint' })
  factura_id: number;

  @Column({
    name: 'origen_pago',
    type: 'enum',
    enum: OrigenPago,
  })
  origen_pago: OrigenPago;

  @Column({ name: 'datos_json', type: 'text', nullable: true })
  datos_json: string | null;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fecha_creacion: Date;

  @ManyToOne(() => Factura)
  @JoinColumn({ name: 'factura_id' })
  factura: Factura;
}
