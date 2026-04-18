import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { PublicAdminController } from './public-admin.controller';
import { CompanyAdminController } from './company-admin.controller';
import { CompanyAdminService } from './company-admin.service';
import { EmployeeAdminController } from './employee-admin.controller';
import { EmployeeAdminService } from './employee-admin.service';
import { AttendanceAdminController } from './attendance-admin.controller';
import { AttendanceAdminService } from './attendance-admin.service';
import { PayrollAdminController } from './payroll-admin.controller';
import { PayrollAdminService } from './payroll-admin.service';
import { AdminApprovalRequest } from './entities/admin-approval-request.entity';
import { Empresa } from './entities/empresa.entity';
import { Sucursal } from './entities/sucursal.entity';
import { Personal } from './entities/personal.entity';
import { SucursalPersonal } from './entities/sucursal-personal.entity';
import { User } from '../users/entities/user.entity';
import { VerificationCode } from '../users/entities/verification-code.entity';
import { MailModule } from '../mail/mail.module';
import { FacturacionModule } from '../facturacion/facturacion.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AdminApprovalRequest,
      User,
      VerificationCode,
      Empresa,
      Sucursal,
      Personal,
      SucursalPersonal,
    ]),
    ConfigModule,
    MailModule,
    forwardRef(() => FacturacionModule),
  ],
  controllers: [
    AdminController,
    PublicAdminController,
    CompanyAdminController,
    EmployeeAdminController,
    AttendanceAdminController,
    PayrollAdminController,
  ],
  providers: [
    AdminService, 
    CompanyAdminService, 
    EmployeeAdminService,
    AttendanceAdminService,
    PayrollAdminService,
  ],
  exports: [
    AdminService, 
    CompanyAdminService, 
    EmployeeAdminService,
    AttendanceAdminService,
    PayrollAdminService,
  ],
})
export class AdminModule {}


