import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EmployeeAdminService } from './employee-admin.service';
import {
  CreateEmpleadoDto,
  UpdateEmpleadoDto,
  AsignarSucursalDto,
} from './dto/employee.dto';

@Controller('admin/employees')
@UseGuards(JwtAuthGuard)
export class EmployeeAdminController {
  constructor(private readonly employeeService: EmployeeAdminService) {}

  /**
   * GET /admin/employees/available-users
   * Lista usuarios que pueden ser convertidos a empleados
   */
  @Get('available-users')
  async getUsuariosDisponibles(@Request() req) {
    return this.employeeService.getUsuariosDisponibles(req.user.id);
  }

  /**
   * GET /admin/employees/schedules
   * Obtener horarios de empleados agrupados por sucursal
   */
  @Get('schedules')
  async getHorariosEmpleados(@Request() req) {
    return this.employeeService.getHorariosEmpleados(req.user.id);
  }

  /**
   * GET /admin/employees/branches
   * Lista sucursales disponibles para asignar
   */
  @Get('branches')
  async getSucursalesDisponibles(@Request() req) {
    return this.employeeService.getSucursalesDisponibles(req.user.id);
  }

  /**
   * GET /admin/employees
   * Lista todos los empleados de las empresas del admin
   */
  @Get()
  async getEmpleados(@Request() req) {
    return this.employeeService.getEmpleados(req.user.id);
  }

  /**
   * GET /admin/employees/:id
   * Obtener detalle de un empleado
   */
  @Get(':id')
  async getEmpleadoDetalle(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    return this.employeeService.getEmpleadoDetalle(id, req.user.id);
  }

  /**
   * POST /admin/employees
   * Convertir un usuario a empleado
   */
  @Post()
  async crearEmpleado(@Body() dto: CreateEmpleadoDto, @Request() req) {
    return this.employeeService.crearEmpleado(req.user.id, dto);
  }

  /**
   * PATCH /admin/employees/:id
   * Actualizar datos del empleado
   */
  @Patch(':id')
  async actualizarEmpleado(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmpleadoDto,
    @Request() req,
  ) {
    return this.employeeService.actualizarEmpleado(id, req.user.id, dto);
  }

  /**
   * DELETE /admin/employees/:id
   * Desactivar empleado
   */
  @Delete(':id')
  async desactivarEmpleado(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    return this.employeeService.desactivarEmpleado(id, req.user.id);
  }

  /**
   * POST /admin/employees/:id/assign-branch
   * Asignar empleado a sucursal
   */
  @Post(':id/assign-branch')
  async asignarASucursal(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AsignarSucursalDto,
  ) {
    return this.employeeService.asignarASucursal(id, dto);
  }

  /**
   * DELETE /admin/employees/:id/unassign-branch/:branchId
   * Desasignar empleado de sucursal
   */
  @Delete(':id/unassign-branch/:branchId')
  async desasignarDeSucursal(
    @Param('id', ParseIntPipe) id: number,
    @Param('branchId', ParseIntPipe) branchId: number,
  ) {
    return this.employeeService.desasignarDeSucursal(id, branchId);
  }
}
