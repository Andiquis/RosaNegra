import { IsInt, IsNumber, IsOptional } from 'class-validator';

export class IniciarPagoDto {
  @IsOptional()
  @IsInt()
  empresaId?: number;

  @IsOptional()
  @IsInt()
  sucursalId?: number;

  @IsOptional()
  @IsNumber()
  monto?: number; // Si no se env, se usa el monto por defecto (empresa o sucursal)
}
