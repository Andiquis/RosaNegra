import {
  IsString,
  IsOptional,
  IsEmail,
  IsEnum,
  Length,
  Matches,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum EstadoEmpresa {
  PENDIENTE = 'pendiente',
  APROBADA = 'aprobada',
  RECHAZADA = 'rechazada',
  INACTIVA = 'inactiva',
  SUSPENDIDA = 'suspendida',
}

export class CreateEmpresaDto {
  @ApiProperty({
    description: 'Nombre de la empresa',
    example: 'Restaurante Rosa Negra',
    maxLength: 200,
  })
  @IsString()
  @Length(3, 200, { message: 'El nombre debe tener entre 3 y 200 caracteres' })
  nombre_empresa: string;

  @ApiPropertyOptional({
    description: 'RUC de la empresa (11 dígitos para Perú)',
    example: '20123456789',
    pattern: '^[0-9]{11}$',
  })
  @IsOptional()
  @IsString()
  @Length(11, 11, { message: 'El RUC debe tener exactamente 11 dígitos' })
  @Matches(/^[0-9]{11}$/, { message: 'El RUC debe contener solo números' })
  ruc_empresa?: string;

  @ApiPropertyOptional({
    description: 'Razón social de la empresa',
    example: 'RESTAURANTE ROSA NEGRA S.A.C.',
    maxLength: 300,
  })
  @IsOptional()
  @IsString()
  @Length(3, 300)
  razon_social?: string;

  @ApiPropertyOptional({
    description: 'Teléfono de contacto',
    example: '+51 987654321',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  @Length(7, 20)
  telefono_empresa?: string;

  @ApiPropertyOptional({
    description: 'Email corporativo',
    example: 'contacto@rosanegra.com',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Email inválido' })
  email_empresa?: string;

  @ApiPropertyOptional({
    description: 'Dirección física de la empresa',
    example: 'Av. Principal 123, Lima',
  })
  @IsOptional()
  @IsString()
  direccion_empresa?: string;

  @ApiPropertyOptional({
    description: 'Rubro o sector empresarial',
    example: 'Restaurantes y Gastronomía',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Length(3, 100)
  rubro_empresa?: string;

  @ApiPropertyOptional({
    description: 'URL del logo de la empresa',
    example: 'https://example.com/logo.png',
  })
  @IsOptional()
  @IsUrl({}, { message: 'URL de logo inválida' })
  logo_url?: string;

  @ApiPropertyOptional({
    description: 'Sitio web corporativo',
    example: 'https://www.rosanegra.com',
  })
  @IsOptional()
  @IsUrl({}, { message: 'URL de sitio web inválida' })
  sitio_web?: string;

  @ApiPropertyOptional({
    description: 'Estado de la empresa',
    enum: EstadoEmpresa,
    default: EstadoEmpresa.PENDIENTE,
  })
  @IsOptional()
  @IsEnum(EstadoEmpresa, { message: 'Estado de empresa inválido' })
  estado_empresa?: EstadoEmpresa;
}
