import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  HttpStatus,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CompanyAdminService } from './company-admin.service';
import { CreateEmpresaDto, EstadoEmpresa } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { CreateSucursalDto } from './dto/create-sucursal.dto';
import { UpdateSucursalDto } from './dto/update-sucursal.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Company Admin')
@ApiBearerAuth('access-token')
@Controller('admin/company-management')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
export class CompanyAdminController {
  constructor(private readonly companyAdminService: CompanyAdminService) {}

  // ==========================================
  // ENDPOINTS DE EMPRESAS
  // ==========================================

  @Post('empresas')
  @ApiOperation({
    summary: 'Crear nueva empresa',
    description: 'Registra una nueva empresa en el sistema',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Empresa creada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'El RUC ya está registrado',
  })
  async createEmpresa(
    @Body() createEmpresaDto: CreateEmpresaDto,
    @Request() req,
  ) {
    return await this.companyAdminService.createEmpresa(
      createEmpresaDto,
      parseInt(req.user.id),
    );
  }

  @Get('empresas')
  @ApiOperation({
    summary: 'Listar todas las empresas',
    description: 'Obtiene listado completo de empresas con sus sucursales',
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: EstadoEmpresa,
    description: 'Filtrar por estado de empresa',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Listado de empresas obtenido',
  })
  async findAllEmpresas(@Query('estado') estado?: EstadoEmpresa) {
    if (estado) {
      return await this.companyAdminService.findEmpresasByEstado(estado);
    }
    return await this.companyAdminService.findAllEmpresas();
  }

  @Get('empresas/:id')
  @ApiOperation({
    summary: 'Obtener empresa por ID',
    description: 'Retorna información detallada de una empresa',
  })
  @ApiParam({ name: 'id', description: 'ID de la empresa' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Empresa encontrada' })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Empresa no encontrada',
  })
  async findEmpresaById(@Param('id', ParseIntPipe) id: number) {
    return await this.companyAdminService.findEmpresaById(id);
  }

  @Patch('empresas/:id')
  @ApiOperation({
    summary: 'Actualizar empresa',
    description: 'Modifica información de una empresa existente',
  })
  @ApiParam({ name: 'id', description: 'ID de la empresa' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Empresa actualizada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Empresa no encontrada',
  })
  async updateEmpresa(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmpresaDto: UpdateEmpresaDto,
  ) {
    return await this.companyAdminService.updateEmpresa(id, updateEmpresaDto);
  }

  @Patch('empresas/:id/aprobar')
  @ApiOperation({
    summary: 'Aprobar empresa',
    description: 'Cambia el estado de una empresa a "aprobada"',
  })
  @ApiParam({ name: 'id', description: 'ID de la empresa' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Empresa aprobada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'La empresa no está en estado pendiente',
  })
  async aprobarEmpresa(@Param('id', ParseIntPipe) id: number) {
    return await this.companyAdminService.aprobarEmpresa(id);
  }

  @Patch('empresas/:id/rechazar')
  @ApiOperation({
    summary: 'Rechazar empresa',
    description: 'Cambia el estado de una empresa a "rechazada"',
  })
  @ApiParam({ name: 'id', description: 'ID de la empresa' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Empresa rechazada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'La empresa no está en estado pendiente',
  })
  async rechazarEmpresa(@Param('id', ParseIntPipe) id: number) {
    return await this.companyAdminService.rechazarEmpresa(id);
  }

  @Delete('empresas/:id')
  @ApiOperation({
    summary: 'Eliminar empresa',
    description: 'Desactiva una empresa (soft delete)',
  })
  @ApiParam({ name: 'id', description: 'ID de la empresa' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Empresa desactivada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'La empresa tiene sucursales activas',
  })
  async deleteEmpresa(@Param('id', ParseIntPipe) id: number) {
    return await this.companyAdminService.deleteEmpresa(id);
  }

  // ==========================================
  // ENDPOINTS DE SUCURSALES
  // ==========================================

  @Post('sucursales')
  @ApiOperation({
    summary: 'Crear nueva sucursal',
    description: 'Registra una nueva sucursal para una empresa',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Sucursal creada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'El código de sucursal ya existe',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'La empresa no está aprobada',
  })
  async createSucursal(@Body() createSucursalDto: CreateSucursalDto) {
    return await this.companyAdminService.createSucursal(createSucursalDto);
  }

  @Get('sucursales')
  @ApiOperation({
    summary: 'Listar todas las sucursales',
    description: 'Obtiene listado completo de sucursales',
  })
  @ApiQuery({
    name: 'id_empresa',
    required: false,
    description: 'Filtrar por ID de empresa',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Listado de sucursales obtenido',
  })
  async findAllSucursales(@Query('id_empresa') id_empresa?: string) {
    if (id_empresa) {
      return await this.companyAdminService.findSucursalesByEmpresa(
        parseInt(id_empresa),
      );
    }
    return await this.companyAdminService.findAllSucursales();
  }

  @Get('sucursales/:id')
  @ApiOperation({
    summary: 'Obtener sucursal por ID',
    description: 'Retorna información detallada de una sucursal',
  })
  @ApiParam({ name: 'id', description: 'ID de la sucursal' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sucursal encontrada',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Sucursal no encontrada',
  })
  async findSucursalById(@Param('id', ParseIntPipe) id: number) {
    return await this.companyAdminService.findSucursalById(id);
  }

  @Patch('sucursales/:id')
  @ApiOperation({
    summary: 'Actualizar sucursal',
    description: 'Modifica información de una sucursal existente',
  })
  @ApiParam({ name: 'id', description: 'ID de la sucursal' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sucursal actualizada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Sucursal no encontrada',
  })
  async updateSucursal(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSucursalDto: UpdateSucursalDto,
  ) {
    return await this.companyAdminService.updateSucursal(id, updateSucursalDto);
  }

  @Patch('sucursales/:id/reset-password')
  @ApiOperation({
    summary: 'Resetear contraseña de sucursal',
    description:
      'Genera una nueva contraseña o establece una personalizada para la sucursal',
  })
  @ApiParam({ name: 'id', description: 'ID de la sucursal' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Contraseña reseteada exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Sucursal no encontrada',
  })
  async resetSucursalPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { password?: string },
  ) {
    return await this.companyAdminService.resetSucursalPassword(
      id,
      body?.password,
    );
  }

  @Delete('sucursales/:id')
  @ApiOperation({
    summary: 'Eliminar sucursal',
    description: 'Desactiva una sucursal (soft delete)',
  })
  @ApiParam({ name: 'id', description: 'ID de la sucursal' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sucursal desactivada exitosamente',
  })
  async deleteSucursal(@Param('id', ParseIntPipe) id: number) {
    return await this.companyAdminService.deleteSucursal(id);
  }

  @Get('empresas/:id/sucursales')
  @ApiOperation({
    summary: 'Obtener sucursales de una empresa',
    description: 'Lista todas las sucursales de una empresa específica',
  })
  @ApiParam({ name: 'id', description: 'ID de la empresa' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Listado de sucursales obtenido',
  })
  async findSucursalesByEmpresa(@Param('id', ParseIntPipe) id: number) {
    return await this.companyAdminService.findSucursalesByEmpresa(id);
  }

  // ==========================================
  // ESTADÍSTICAS
  // ==========================================

  @Get('estadisticas')
  @ApiOperation({
    summary: 'Obtener estadísticas',
    description: 'Retorna estadísticas de empresas y sucursales',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Estadísticas obtenidas',
  })
  async getEstadisticas() {
    return await this.companyAdminService.getEstadisticas();
  }

  // ==========================================
  // USUARIOS
  // ==========================================

  @Get('usuarios')
  @ApiOperation({
    summary: 'Obtener usuarios por código de empresa',
    description:
      'Lista usuarios cuyo código de invitación coincide con códigos de empresa del admin',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Listado de usuarios obtenido',
  })
  async findUsuariosByCodigosEmpresa(@Request() req) {
    return await this.companyAdminService.findUsuariosByCodigosEmpresa(
      parseInt(req.user.id),
    );
  }
}
