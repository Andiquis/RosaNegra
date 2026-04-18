import { Controller, Get, Query, UseGuards, Request, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AttendanceAdminService } from './attendance-admin.service';

@Controller('admin/attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceAdminController {
  constructor(private readonly attendanceService: AttendanceAdminService) {}

  /**
   * GET /admin/attendance/report
   * Obtener reporte de asistencias con filtros
   */
  @Get('report')
  async getAttendanceReport(
    @Request() req: any,
    @Query('fechaInicio') fechaInicio?: string,
    @Query('fechaFin') fechaFin?: string,
    @Query('idSucursal') idSucursal?: string,
    @Query('idEmpleado') idEmpleado?: string,
  ) {
    return this.attendanceService.getAttendanceReport(req.user.id, {
      fechaInicio,
      fechaFin,
      idSucursal: idSucursal ? parseInt(idSucursal) : undefined,
      idEmpleado: idEmpleado ? parseInt(idEmpleado) : undefined,
    });
  }

  /**
   * GET /admin/attendance/employee/:id
   * Obtener detalle de asistencias de un empleado
   */
  @Get('employee/:id')
  async getEmployeeDetail(
    @Request() req: any,
    @Param('id') id: string,
    @Query('fechaInicio') fechaInicio?: string,
    @Query('fechaFin') fechaFin?: string,
  ) {
    return this.attendanceService.getEmployeeAttendanceDetail(
      req.user.id,
      parseInt(id),
      fechaInicio,
      fechaFin,
    );
  }

  /**
   * GET /admin/attendance/sucursales
   * Obtener sucursales para filtros
   */
  @Get('sucursales')
  async getSucursales(@Request() req: any) {
    return this.attendanceService.getSucursalesAdmin(req.user.id);
  }
}
