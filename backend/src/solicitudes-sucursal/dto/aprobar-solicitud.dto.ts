import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsEnum,
  IsPositive,
  Min,
  Max,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class AprobarSolicitudDto {
  @ApiProperty({
    description: 'Cargo que ocupará el empleado',
    example: 'Vendedor',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'El cargo es obligatorio' })
  @MaxLength(100)
  cargo: string;

  @ApiPropertyOptional({
    description: 'Departamento al que pertenecerá',
    example: 'Ventas',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  departamento?: string;

  @ApiPropertyOptional({
    description: 'Salario mensual',
    example: 1500.0,
    minimum: 0,
    maximum: 999999.99,
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El salario debe tener máximo 2 decimales' },
  )
  @IsOptional()
  @Min(0, { message: 'El salario no puede ser negativo' })
  @Max(999999.99, { message: 'El salario supera el límite permitido' })
  @Type(() => Number)
  salario?: number;

  @ApiPropertyOptional({
    description: 'Moneda del salario',
    example: 'PEN',
    enum: ['PEN', 'USD', 'EUR'],
    default: 'PEN',
  })
  @IsEnum(['PEN', 'USD', 'EUR'], {
    message: 'La moneda debe ser PEN, USD o EUR',
  })
  @IsOptional()
  moneda?: 'PEN' | 'USD' | 'EUR';

  @ApiPropertyOptional({
    description: 'Porcentaje de comisión',
    example: 5.0,
    minimum: 0,
    maximum: 100,
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'La comisión debe tener máximo 2 decimales' },
  )
  @IsOptional()
  @Min(0, { message: 'La comisión no puede ser negativa' })
  @Max(100, { message: 'La comisión no puede superar el 100%' })
  @Type(() => Number)
  comision_porcentaje?: number;

  @ApiPropertyOptional({
    description: 'Turno de trabajo',
    example: 'mañana',
    enum: ['mañana', 'tarde', 'noche', 'rotativo'],
  })
  @IsEnum(['mañana', 'tarde', 'noche', 'rotativo'], {
    message: 'El turno debe ser: mañana, tarde, noche o rotativo',
  })
  @IsOptional()
  turno?: 'mañana' | 'tarde' | 'noche' | 'rotativo';

  @ApiPropertyOptional({
    description: 'ID del rol a asignar',
    example: 5,
  })
  @IsNumber({}, { message: 'El ID del rol debe ser un número' })
  @IsPositive({ message: 'El ID del rol debe ser positivo' })
  @IsOptional()
  @Type(() => Number)
  id_rol?: number;

  @ApiPropertyOptional({
    description: 'Si el empleado será responsable de la sucursal',
    example: false,
  })
  @IsOptional()
  es_responsable?: boolean;
}
