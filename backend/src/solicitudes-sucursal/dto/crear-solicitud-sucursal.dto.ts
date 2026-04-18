import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CrearSolicitudSucursalDto {
  @ApiProperty({
    description: 'Código único de la sucursal',
    example: 'SUC-001',
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty({ message: 'El código de sucursal es obligatorio' })
  @MaxLength(20, {
    message: 'El código de sucursal no puede superar los 20 caracteres',
  })
  codigo_sucursal: string;

  @ApiPropertyOptional({
    description: 'Mensaje opcional del usuario al solicitar unirse',
    example:
      'Tengo experiencia en ventas y me gustaría formar parte del equipo',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, {
    message: 'El mensaje no puede superar los 500 caracteres',
  })
  mensaje_usuario?: string;
}
