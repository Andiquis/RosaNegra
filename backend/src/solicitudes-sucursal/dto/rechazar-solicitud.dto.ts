import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RechazarSolicitudDto {
  @ApiProperty({
    description: 'Motivo del rechazo de la solicitud',
    example: 'No cumple con los requisitos mínimos para el puesto',
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty({ message: 'El motivo de rechazo es obligatorio' })
  @MaxLength(500, {
    message: 'El motivo no puede superar los 500 caracteres',
  })
  motivo_rechazo: string;
}
