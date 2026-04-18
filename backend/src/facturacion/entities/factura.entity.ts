import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Empresa } from '../../admin/entities/empresa.entity';
import { Sucursal } from '../../admin/entities/sucursal.entity';

export enum EstadoFactura {
  PENDIENTE = 'pendiente',
  PAGADO = 'pagado',
  VENCIDO = 'vencido',
}

@Entity('t_facturas')
export class Factura {
  @PrimaryGeneratedColumn({ name: 'id_factura', type: 'bigint' })
  id_factura: number;

  @Column({ name: 'empresa_id', type: 'bigint', nullable: true })
  empresa_id: number | null;

  @Column({ name: 'sucursal_id', type: 'bigint', nullable: true })
  sucursal_id: number | null;

  @Column({ name: 'periodo', type: 'varchar', length: 7 })
  periodo: string; // YYYY-MM

  @Column({ name: 'monto', type: 'decimal', precision: 10, scale: 2 })
  monto: string;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoFactura,
    default: EstadoFactura.PENDIENTE,
  })
  estado: EstadoFactura;

  @Column({ name: 'fecha_pago', type: 'datetime', nullable: true })
  fecha_pago: Date | null;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fecha_creacion: Date;

  @ManyToOne(() => Empresa, { nullable: true })
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa | null;

  @ManyToOne(() => Sucursal, { nullable: true })
  @JoinColumn({ name: 'sucursal_id' })
  sucursal: Sucursal | null;
}
