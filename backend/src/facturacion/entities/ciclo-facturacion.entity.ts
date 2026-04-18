import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('t_ciclos_facturacion')
export class CicloFacturacion {
  @PrimaryGeneratedColumn({ name: 'id_ciclo', type: 'bigint' })
  id_ciclo: number;

  @Column({ name: 'periodo', type: 'varchar', length: 7, unique: true })
  periodo: string; // YYYY-MM

  @Column({ name: 'fecha_cierre', type: 'date' })
  fecha_cierre: string; // YYYY-MM-DD

  @Column({ name: 'fecha_bloqueo', type: 'date' })
  fecha_bloqueo: string; // YYYY-MM-DD
}
