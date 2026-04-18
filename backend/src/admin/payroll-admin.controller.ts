import { Controller, Get, Query, UseGuards, Request, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PayrollAdminService } from './payroll-admin.service';

@Controller('admin/payroll')
@UseGuards(JwtAuthGuard)
export class PayrollAdminController {
  constructor(private readonly payrollService: PayrollAdminService) {}

  /**
   * GET /admin/payroll/report
   * Obtener reporte de pagos/planilla
   */
  @Get('report')
  async getPayrollReport(
    @Request() req: any,
    @Query('mes') mes?: string,
    @Query('anio') anio?: string,
    @Query('idSucursal') idSucursal?: string,
    @Query('idEmpleado') idEmpleado?: string,
  ) {
    return this.payrollService.getPayrollReport(req.user.id, {
      mes: mes ? parseInt(mes) : undefined,
      anio: anio ? parseInt(anio) : undefined,
      idSucursal: idSucursal ? parseInt(idSucursal) : undefined,
      idEmpleado: idEmpleado ? parseInt(idEmpleado) : undefined,
    });
  }

  /**
   * GET /admin/payroll/employee/:id
   * Obtener detalle de pago de un empleado
   */
  @Get('employee/:id')
  async getEmployeeDetail(
    @Request() req: any,
    @Param('id') id: string,
    @Query('mes') mes?: string,
    @Query('anio') anio?: string,
  ) {
    return this.payrollService.getEmployeePayrollDetail(
      req.user.id,
      parseInt(id),
      mes ? parseInt(mes) : undefined,
      anio ? parseInt(anio) : undefined,
    );
  }
}
