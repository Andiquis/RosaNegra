import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';

export class CompanyLoginDto {
  @ApiProperty({
    description: 'Código único de la empresa/sucursal',
    example: 'EMP001',
    minLength: 3,
    maxLength: 20,
  })
  @IsNotEmpty({ message: 'El código de empresa es requerido' })
  @IsString({ message: 'El código de empresa debe ser una cadena de texto' })
  @MinLength(3, {
    message: 'El código de empresa debe tener al menos 3 caracteres',
  })
  @MaxLength(20, {
    message: 'El código de empresa no puede exceder 20 caracteres',
  })
  codigoSucursal: string;

  @ApiProperty({
    description: 'Contraseña de la empresa/sucursal',
    example: 'SecurePass123!',
    minLength: 6,
  })
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;
}
