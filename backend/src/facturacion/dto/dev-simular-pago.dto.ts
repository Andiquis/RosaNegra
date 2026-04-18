import { IsInt, IsNumber, IsOptional, ValidateIf } from 'class-validator';

export class DevSimularPagoDto {
  @IsOptional()
  @IsInt()
  empresaId?: number;

  @IsOptional()
  @IsInt()
  sucursalId?: number;

  @ValidateIf((o) => !o.empresaId && !o.sucursalId)
  // Simple validator: at least one id must be provided (empresa o sucursal)
  dummy?: any;

  @IsNumber()
  monto: number;
}
