import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Empresa, EstadoEmpresa } from './entities/empresa.entity';
import { Sucursal, EstadoSucursal } from './entities/sucursal.entity';
import { User } from '../users/entities/user.entity';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { CreateSucursalDto } from './dto/create-sucursal.dto';
import { UpdateSucursalDto } from './dto/update-sucursal.dto';
import { FacturacionService } from '../facturacion/services/facturacion.service';

@Injectable()
export class CompanyAdminService {
  constructor(
    @InjectRepository(Empresa)
    private empresaRepository: Repository<Empresa>,
    @InjectRepository(Sucursal)
    private sucursalRepository: Repository<Sucursal>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(forwardRef(() => FacturacionService))
    private facturacionService: FacturacionService,
  ) {}

  // ==========================================
  // GESTIÓN DE EMPRESAS
  // ==========================================

  /**
   * Generar código único de empresa
   * Formato: EMP-XXXXXX (6 caracteres alfanuméricos)
   */
  private async generateCodigoEmpresa(): Promise<string> {
    let codigo = '';
    let exists = true;
    const maxAttempts = 10;
    let attempts = 0;

    while (exists && attempts < maxAttempts) {
      // Generar código de 6 caracteres alfanuméricos (mayúsculas y números)
      const timestamp = Date.now().toString(36).toUpperCase(); // Base36 del timestamp
      const random = Math.random().toString(36).substring(2, 6).toUpperCase(); // 4 caracteres random

      // Combinar timestamp (últimos 2 chars) + random (4 chars) = 6 caracteres
      const uniquePart = (timestamp.slice(-2) + random).substring(0, 6);
      codigo = `EMP-${uniquePart}`;

      // Verificar si el código ya existe
      const existingCode = await this.empresaRepository.findOne({
        where: { codigo_de_empresa: codigo },
      });

      if (!existingCode) {
        exists = false;
      } else {
        attempts++;
      }
    }

    if (attempts >= maxAttempts) {
      throw new InternalServerErrorException(
        'No se pudo generar un código único de empresa',
      );
    }

    return codigo;
  }

  /**
   * Crear una nueva empresa
   */
  async createEmpresa(
    createEmpresaDto: CreateEmpresaDto,
    id_usuario: number,
  ): Promise<Empresa> {
    try {
      // Verificar si el RUC ya existe
      if (createEmpresaDto.ruc_empresa) {
        const existingRuc = await this.empresaRepository.findOne({
          where: { ruc_empresa: createEmpresaDto.ruc_empresa },
        });
        if (existingRuc) {
          throw new ConflictException('El RUC ya está registrado');
        }
      }

      // Contar cuántas empresas tiene este usuario
      const empresasCount = await this.empresaRepository.count({
        where: { id_usuario },
      });

      // Generar código único de empresa
      const codigo_de_empresa = await this.generateCodigoEmpresa();

      // ========================================================
      // FACTURACIÓN DESHABILITADA: Todas las empresas se aprueban automáticamente
      // TODO: Restaurar cuando se integre Culqi
      // ========================================================
      const estado_empresa = EstadoEmpresa.APROBADA; // Siempre aprobada

      const empresa = this.empresaRepository.create({
        ...createEmpresaDto,
        codigo_de_empresa,
        id_usuario,
        estado_empresa,
        fecha_aprobacion: new Date(), // Auto-aprobar
      });

      const savedEmpresa = await this.empresaRepository.save(empresa);

      // COMENTADO: Generación de factura deshabilitada hasta integrar Culqi
      // if (empresasCount > 0) {
      //   try {
      //     await this.facturacionService.generarFacturaActivacionEmpresa(
      //       savedEmpresa.id_empresa,
      //     );
      //   } catch (factError) {
      //     console.error('Error al generar factura de activación:', factError);
      //   }
      // }

      return savedEmpresa;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al crear la empresa: ' + error.message,
      );
    }
  }

  /**
   * Obtener todas las empresas
   */
  async findAllEmpresas(): Promise<Empresa[]> {
    try {
      return await this.empresaRepository.find({
        relations: ['usuario', 'sucursales'],
        order: { fecha_registro: 'DESC' },
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Error al obtener empresas: ' + error.message,
      );
    }
  }

  /**
   * Obtener empresas por estado
   */
  async findEmpresasByEstado(estado: EstadoEmpresa): Promise<Empresa[]> {
    try {
      return await this.empresaRepository.find({
        where: { estado_empresa: estado },
        relations: ['usuario', 'sucursales'],
        order: { fecha_registro: 'DESC' },
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Error al obtener empresas: ' + error.message,
      );
    }
  }

  /**
   * Obtener una empresa por ID
   */
  async findEmpresaById(id: number): Promise<Empresa> {
    try {
      const empresa = await this.empresaRepository.findOne({
        where: { id_empresa: id },
        relations: ['usuario', 'sucursales'],
      });

      if (!empresa) {
        throw new NotFoundException(`Empresa con ID ${id} no encontrada`);
      }

      return empresa;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al obtener empresa: ' + error.message,
      );
    }
  }

  /**
   * Actualizar una empresa
   */
  async updateEmpresa(
    id: number,
    updateEmpresaDto: UpdateEmpresaDto,
  ): Promise<Empresa> {
    try {
      const empresa = await this.findEmpresaById(id);

      // Verificar RUC duplicado si se está actualizando
      if (
        updateEmpresaDto.ruc_empresa &&
        updateEmpresaDto.ruc_empresa !== empresa.ruc_empresa
      ) {
        const existingRuc = await this.empresaRepository.findOne({
          where: { ruc_empresa: updateEmpresaDto.ruc_empresa },
        });
        if (existingRuc) {
          throw new ConflictException('El RUC ya está registrado');
        }
      }

      Object.assign(empresa, updateEmpresaDto);
      return await this.empresaRepository.save(empresa);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al actualizar empresa: ' + error.message,
      );
    }
  }

  /**
   * Aprobar una empresa
   */
  async aprobarEmpresa(id: number): Promise<Empresa> {
    try {
      const empresa = await this.findEmpresaById(id);

      if (empresa.estado_empresa !== EstadoEmpresa.PENDIENTE) {
        throw new BadRequestException(
          'Solo se pueden aprobar empresas pendientes',
        );
      }

      empresa.estado_empresa = EstadoEmpresa.APROBADA;
      empresa.fecha_aprobacion = new Date();

      return await this.empresaRepository.save(empresa);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al aprobar empresa: ' + error.message,
      );
    }
  }

  /**
   * Rechazar una empresa
   */
  async rechazarEmpresa(id: number): Promise<Empresa> {
    try {
      const empresa = await this.findEmpresaById(id);

      if (empresa.estado_empresa !== EstadoEmpresa.PENDIENTE) {
        throw new BadRequestException(
          'Solo se pueden rechazar empresas pendientes',
        );
      }

      empresa.estado_empresa = EstadoEmpresa.RECHAZADA;

      return await this.empresaRepository.save(empresa);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al rechazar empresa: ' + error.message,
      );
    }
  }

  /**
   * Eliminar una empresa (hard delete - elimina de la DB)
   */
  async deleteEmpresa(id: number): Promise<{ message: string }> {
    try {
      const empresa = await this.findEmpresaById(id);

      // Primero eliminar todas las sucursales de esta empresa
      await this.sucursalRepository.delete({ id_empresa: id });

      // Luego eliminar la empresa
      await this.empresaRepository.delete(id);

      return { message: `Empresa "${empresa.nombre_empresa}" eliminada correctamente` };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al eliminar empresa: ' + error.message,
      );
    }
  }

  // ==========================================
  // GESTIÓN DE SUCURSALES
  // ==========================================

  /**
   * Generar código único de sucursal
   */
  private async generateUniqueSucursalCode(
    id_empresa: number,
  ): Promise<string> {
    const empresa = await this.empresaRepository.findOne({
      where: { id_empresa },
    });

    if (!empresa) {
      throw new NotFoundException('Empresa no encontrada');
    }

    // Iniciales (3 letras)
    const initials = empresa.nombre_empresa
      .substring(0, 3)
      .toUpperCase()
      .replace(/[^A-Z]/g, '');

    // 5 dígitos aleatorios
    const randomDigits = () =>
      String(Math.floor(10000 + Math.random() * 90000));

    let codigo = `${initials}${randomDigits()}`;
    let attempts = 0;

    // Verificar unicidad y generar alternativo si existe
    while (attempts < 100) {
      const exists = await this.sucursalRepository.findOne({
        where: { codigo_sucursal: codigo },
      });
      if (!exists) {
        return codigo;
      }
      // Si existe, generar nuevo código
      codigo = `${initials}${randomDigits()}`;
      attempts++;
    }

    // Si después de 100 intentos no se encuentra código único, usar timestamp
    return `${initials}${Date.now().toString().slice(-5)}`;
  }

  /**
   * Crear una nueva sucursal
   */
  async createSucursal(
    createSucursalDto: CreateSucursalDto,
  ): Promise<Sucursal> {
    try {
      // Verificar que la empresa existe
      const empresa = await this.findEmpresaById(createSucursalDto.id_empresa);

      if (empresa.estado_empresa !== EstadoEmpresa.APROBADA) {
        throw new BadRequestException(
          'Solo se pueden crear sucursales para empresas aprobadas',
        );
      }

      // Generar código único automáticamente
      const codigo_sucursal = await this.generateUniqueSucursalCode(
        createSucursalDto.id_empresa,
      );

      // Hash de la contraseña
      const hashedPassword = await bcrypt.hash(
        createSucursalDto.password_sucursal,
        10,
      );

      const sucursal = this.sucursalRepository.create({
        ...createSucursalDto,
        codigo_sucursal,
        password_sucursal: hashedPassword,
      });

      return await this.sucursalRepository.save(sucursal);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al crear sucursal: ' + error.message,
      );
    }
  }

  /**
   * Obtener todas las sucursales
   */
  async findAllSucursales(): Promise<Sucursal[]> {
    try {
      return await this.sucursalRepository.find({
        relations: ['empresa', 'creador'],
        order: { fecha_creacion: 'DESC' },
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Error al obtener sucursales: ' + error.message,
      );
    }
  }

  /**
   * Obtener sucursales por empresa
   */
  async findSucursalesByEmpresa(id_empresa: number): Promise<Sucursal[]> {
    try {
      await this.findEmpresaById(id_empresa);

      return await this.sucursalRepository.find({
        where: { id_empresa },
        relations: ['creador'],
        order: { fecha_creacion: 'DESC' },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al obtener sucursales: ' + error.message,
      );
    }
  }

  /**
   * Obtener una sucursal por ID
   */
  async findSucursalById(id: number): Promise<Sucursal> {
    try {
      const sucursal = await this.sucursalRepository.findOne({
        where: { id_sucursal: id },
        relations: ['empresa', 'creador'],
      });

      if (!sucursal) {
        throw new NotFoundException(`Sucursal con ID ${id} no encontrada`);
      }

      return sucursal;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al obtener sucursal: ' + error.message,
      );
    }
  }

  /**
   * Actualizar una sucursal
   */
  async updateSucursal(
    id: number,
    updateSucursalDto: UpdateSucursalDto,
  ): Promise<Sucursal> {
    try {
      const sucursal = await this.findSucursalById(id);

      // Verificar código único si se está actualizando
      if (
        updateSucursalDto.codigo_sucursal &&
        updateSucursalDto.codigo_sucursal !== sucursal.codigo_sucursal
      ) {
        const existingCodigo = await this.sucursalRepository.findOne({
          where: { codigo_sucursal: updateSucursalDto.codigo_sucursal },
        });
        if (existingCodigo) {
          throw new ConflictException('El código de sucursal ya existe');
        }
      }

      Object.assign(sucursal, updateSucursalDto);
      return await this.sucursalRepository.save(sucursal);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al actualizar sucursal: ' + error.message,
      );
    }
  }

  /**
   * Eliminar una sucursal (hard delete - elimina de la DB)
   */
  async deleteSucursal(id: number): Promise<{ message: string }> {
    try {
      const sucursal = await this.findSucursalById(id);

      // Eliminar la sucursal de la base de datos
      await this.sucursalRepository.delete(id);

      return { message: `Sucursal "${sucursal.nombre_sucursal}" eliminada correctamente` };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al eliminar sucursal: ' + error.message,
      );
    }
  }

  /**
   * Resetear contraseña de una sucursal
   * Si se proporciona una contraseña, la usa; si no, genera una temporal
   */
  async resetSucursalPassword(
    id: number,
    customPassword?: string,
  ): Promise<{
    message: string;
    nueva_password: string;
    sucursal: string;
    codigo: string;
  }> {
    try {
      const sucursal = await this.findSucursalById(id);

      let nuevaPassword: string;

      if (customPassword && customPassword.trim().length >= 6) {
        // Usar la contraseña proporcionada
        nuevaPassword = customPassword.trim();
      } else if (customPassword && customPassword.trim().length > 0) {
        throw new BadRequestException(
          'La contraseña debe tener al menos 6 caracteres',
        );
      } else {
        // Generar una contraseña temporal de 12 caracteres
        const chars =
          'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
        nuevaPassword = '';
        for (let i = 0; i < 12; i++) {
          nuevaPassword += chars.charAt(
            Math.floor(Math.random() * chars.length),
          );
        }
      }

      // Hash de la nueva contraseña
      const hashedPassword = await bcrypt.hash(nuevaPassword, 10);

      // Actualizar la contraseña en la base de datos
      await this.sucursalRepository.update(id, {
        password_sucursal: hashedPassword,
      });

      return {
        message: 'Contraseña reseteada exitosamente',
        nueva_password: nuevaPassword,
        sucursal: sucursal.nombre_sucursal,
        codigo: sucursal.codigo_sucursal,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error al resetear contraseña: ' + error.message,
      );
    }
  }

  /**
   * Obtener estadísticas de empresas y sucursales
   */
  async getEstadisticas() {
    try {
      const [
        totalEmpresas,
        empresasPendientes,
        empresasAprobadas,
        empresasRechazadas,
        totalSucursales,
        sucursalesActivas,
      ] = await Promise.all([
        this.empresaRepository.count(),
        this.empresaRepository.count({
          where: { estado_empresa: EstadoEmpresa.PENDIENTE },
        }),
        this.empresaRepository.count({
          where: { estado_empresa: EstadoEmpresa.APROBADA },
        }),
        this.empresaRepository.count({
          where: { estado_empresa: EstadoEmpresa.RECHAZADA },
        }),
        this.sucursalRepository.count(),
        this.sucursalRepository.count({
          where: { estado_sucursal: EstadoSucursal.ACTIVA },
        }),
      ]);

      return {
        empresas: {
          total: totalEmpresas,
          pendientes: empresasPendientes,
          aprobadas: empresasAprobadas,
          rechazadas: empresasRechazadas,
        },
        sucursales: {
          total: totalSucursales,
          activas: sucursalesActivas,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Error al obtener estadísticas: ' + error.message,
      );
    }
  }

  /**
   * Obtener usuarios cuyo código de invitación coincide con algún código de empresa del admin
   */
  async findUsuariosByCodigosEmpresa(idUsuario: number): Promise<User[]> {
    try {
      // 1. Obtener todas las empresas del admin
      const empresas = await this.empresaRepository.find({
        where: { id_usuario: idUsuario },
        select: ['codigo_de_empresa'],
      });

      if (empresas.length === 0) {
        return [];
      }

      // 2. Extraer los códigos de empresa
      const codigosEmpresa = empresas.map((e) => e.codigo_de_empresa);

      // 3. Buscar usuarios cuyo código de invitación esté en la lista
      const usuarios = await this.userRepository.find({
        where: {
          codigoInvitacion: In(codigosEmpresa),
          activo: true,
        },
        order: { fechaCreacion: 'DESC' },
      });

      return usuarios;
    } catch (error) {
      throw new InternalServerErrorException(
        'Error al obtener usuarios: ' + error.message,
      );
    }
  }
}
