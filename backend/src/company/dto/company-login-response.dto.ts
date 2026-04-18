import { ApiProperty } from '@nestjs/swagger';

export class CompanyLoginResponseDto {
  @ApiProperty({
    description: 'Token de acceso JWT para la empresa',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  companyAccessToken: string;

  @ApiProperty({
    description: 'Token de refresco para renovar el access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  companyRefreshToken: string;

  @ApiProperty({
    description: 'Información de la empresa autenticada',
    example: {
      id: '1',
      codigoSucursal: 'SUC001',
      nombreSucursal: 'Sucursal Lima Centro',
      emailSucursal: 'lima@empresa.com',
      estadoSucursal: 'activa',
      esMatriz: true,
      primerCambioPassword: false,
      empresa: {
        id: '1',
        nombreEmpresa: 'Restaurante El Buen Sabor',
        rucEmpresa: '20123456789',
      },
    },
  })
  company: {
    id: string;
    codigoSucursal: string;
    nombreSucursal: string;
    emailSucursal: string;
    estadoSucursal: string;
    esMatriz: boolean;
    primerCambioPassword: boolean;
    empresa: {
      id: string;
      nombreEmpresa: string;
      rucEmpresa: string;
    };
  };

  @ApiProperty({
    description: 'Mensaje de éxito',
    example: 'Inicio de sesión exitoso',
  })
  message: string;
}
