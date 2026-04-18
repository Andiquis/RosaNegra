import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Empresa, EstadoEmpresa } from '../../admin/entities/empresa.entity';
import { Sucursal, EstadoSucursal } from '../../admin/entities/sucursal.entity';
import { Factura, EstadoFactura } from '../entities/factura.entity';

@Injectable()
export class BloqueoService {
  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,
    @InjectRepository(Sucursal)
    private readonly sucursalRepository: Repository<Sucursal>,
    @InjectRepository(Factura)
    private readonly facturaRepository: Repository<Factura>,
  ) {}

  async empresaEstaBloqueada(empresaId: number): Promise<boolean> {
    const facturasVencidas = await this.facturaRepository.count({
      where: [{ empresa_id: empresaId, estado: EstadoFactura.VENCIDO }],
    });

    if (facturasVencidas > 0) {
      return true;
    }

    const facturasVencidasPorSucursales = await this.facturaRepository
      .createQueryBuilder('f')
      .innerJoin('f.sucursal', 's')
      .where('s.id_empresa = :empresaId', { empresaId })
      .andWhere('f.estado = :estado', { estado: EstadoFactura.VENCIDO })
      .getCount();

    return facturasVencidasPorSucursales > 0;
  }

  async bloquearEmpresaYSubrecursos(empresaId: number): Promise<void> {
    await this.sucursalRepository.update(
      { id_empresa: empresaId },
      { estado_sucursal: EstadoSucursal.BLOQUEADA },
    );
    // Si m adelante agregamos una columna de bloqueo en empresa, se actualiza aqu
  }

  async desbloquearEmpresaYSubrecursos(empresaId: number): Promise<void> {
    await this.sucursalRepository.update(
      { id_empresa: empresaId, estado_sucursal: EstadoSucursal.BLOQUEADA },
      { estado_sucursal: EstadoSucursal.ACTIVA },
    );
  }

  async bloquearEmpresasConFacturasVencidas(periodo: string): Promise<void> {
    const facturas = await this.facturaRepository.find({
      where: { periodo, estado: EstadoFactura.VENCIDO },
      relations: ['empresa', 'sucursal'],
    });

    const empresasAfectadas = new Set<number>();

    for (const factura of facturas) {
      if (factura.empresa_id) {
        empresasAfectadas.add(factura.empresa_id);
      }
      if (factura.sucursal && factura.sucursal.empresa) {
        empresasAfectadas.add(factura.sucursal.empresa.id_empresa);
      }
    }

    for (const empresaId of empresasAfectadas) {
      await this.bloquearEmpresaYSubrecursos(empresaId);
    }
  }

  async desbloquearPorFacturaPagada(factura: Factura): Promise<void> {
    if (factura.empresa_id) {
      // Si es una factura de activación de empresa (factura con empresa_id)
      // cambiar estado de PENDIENTE a APROBADA
      const empresa = await this.empresaRepository.findOne({
        where: { id_empresa: factura.empresa_id },
      });

      if (empresa && empresa.estado_empresa === EstadoEmpresa.PENDIENTE) {
        empresa.estado_empresa = EstadoEmpresa.APROBADA;
        empresa.fecha_aprobacion = new Date();
        await this.empresaRepository.save(empresa);
      }

      // También desbloquear sucursales si estuvieran bloqueadas
      await this.desbloquearEmpresaYSubrecursos(factura.empresa_id);
    } else if (factura.sucursal) {
      await this.desbloquearEmpresaYSubrecursos(factura.sucursal.id_empresa);
    }
  }
}
