/**
 * Estrategia JWT para autenticación de sucursales/empresas
 * Valida tokens JWT específicos para el módulo de companies
 */
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company, CompanyStatus } from '../entities/company.entity';

@Injectable()
export class CompanyJwtStrategy extends PassportStrategy(
  Strategy,
  'company-jwt',
) {
  private readonly logger = new Logger(CompanyJwtStrategy.name);

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new Error('JWT_SECRET not configured');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    this.logger.log(
      `Validando payload de company JWT: ${JSON.stringify(payload)}`,
    );

    // Verificar que sea un token de tipo company
    if (payload.type !== 'company') {
      this.logger.warn('Token no es de tipo company');
      throw new UnauthorizedException('Token inválido para sucursal');
    }

    // Verificar que la empresa existe y está activa
    const company = await this.companyRepository.findOne({
      where: { id: payload.sub },
      select: [
        'id',
        'codigoSucursal',
        'nombreSucursal',
        'emailSucursal',
        'estadoSucursal',
        'esMatriz',
        'idEmpresa',
      ],
    });

    if (!company) {
      this.logger.warn(`Empresa no encontrada: ${payload.sub}`);
      throw new UnauthorizedException('Empresa no válida');
    }

    if (company.estadoSucursal !== CompanyStatus.ACTIVE) {
      this.logger.warn(`Empresa no activa: ${company.codigoSucursal}`);
      throw new UnauthorizedException('Empresa no activa');
    }

    // Retornar información de la empresa para ser adjuntada a request.user
    return {
      id: company.id,
      codigoSucursal: company.codigoSucursal,
      nombreSucursal: company.nombreSucursal,
      emailSucursal: company.emailSucursal,
      estadoSucursal: company.estadoSucursal,
      esMatriz: company.esMatriz,
      idEmpresa: company.idEmpresa,
    };
  }
}
