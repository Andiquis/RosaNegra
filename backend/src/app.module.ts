import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';

import { AppController } from './app.controller';
import { AppService } from './app.service';

// 🔥 Core
import { CoreModule } from './core/core.module';

// Módulos
import { UsersModule } from './users/users.module';
import { MailModule } from './mail/mail.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { SuperAdminModule } from './superadmin/superadmin.module';
import { CleanupModule } from './cleanup/cleanup.module';
import { CompanyModule } from './company/company.module';
import { SolicitudesSucursalModule } from './solicitudes-sucursal/solicitudes-sucursal.module';
import { FacturacionModule } from './facturacion/facturacion.module';

// Configs
import databaseConfig from './core/config/database.config';
import mailConfig from './core/config/mail.config';
import jwtConfig from './core/config/jwt.config';
import facturacionConfig from './core/config/facturacion.config';

// Guard
import { BillingLockGuard } from './auth/guards/billing-lock.guard';

@Module({
  imports: [
    // 🌍 Configuración global
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, mailConfig, jwtConfig, facturacionConfig],
      envFilePath: '.env',
    }),

    // 🗄️ Base de datos (🔥 FIX REAL)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...configService.get('database'),
        autoLoadEntities: true, // 🔥 AQUÍ ESTÁ LA CLAVE
        synchronize: false, // (opcional pero recomendado en prod)
      }),
    }),

    // 🛡️ Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),

    // ⏱️ Tareas programadas
    ScheduleModule.forRoot(),

    // 🔥 CORE
    CoreModule,

    // 📦 Módulos
    UsersModule,
    MailModule,
    AuthModule,
    AdminModule,
    SuperAdminModule,
    CleanupModule,
    CompanyModule,
    SolicitudesSucursalModule,
    FacturacionModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: BillingLockGuard,
    },
  ],
})
export class AppModule {}
