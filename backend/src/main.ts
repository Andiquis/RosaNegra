import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configurar CORS
  app.enableCors({
    origin: '*',
    credentials: false,
  });

  // Pipes globales para validación
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Prefijo global para API (excepto controladores con skipGlobalPrefix)
  app.setGlobalPrefix('api/v1', {
    exclude: ['admin/approve-link/:token', 'admin/reject-link/:token'],
  });

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('RosaNegra API')
    .setDescription('Sistema de Asistencia de Trabajadores - API Documentation')
    .setVersion('1.0')
    .addTag('auth', 'Autenticación con JWT')
    .addTag('users', 'Gestión de usuarios y registro')
    .addTag('Admin', 'Gestión de solicitudes de administrador')
    .addTag(
      'SuperAdmin',
      'Gestión exclusiva de superadministradores. Aprueban/rechazan solicitudes de admins y promocionan usuarios',
    )
    .addTag(
      'Solicitudes de Sucursal',
      'Gestión de solicitudes de ingreso de usuarios a sucursales. Usuarios solicitan unirse, Administradores aprueban/rechazan',
    )
    .addTag(
      '🏢 Company Authentication',
      'Autenticación de Empresas/Sucursales (separado de usuarios)',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Token JWT para usuarios, admins y superadmins',
        in: 'header',
      },
      'access-token', // Default bearer auth
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Token JWT específico para empresas/sucursales',
        in: 'header',
      },
      'company-access-token', // Company-specific bearer auth
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'RosaNegra API Docs',
    customfavIcon: 'https://nestjs.com/img/logo-small.svg',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`🚀 Aplicación corriendo en: http://localhost:${port}`);
  console.log(`📝 API disponible en: http://localhost:${port}/api/v1`);
  console.log(`📚 Swagger Docs: http://localhost:${port}/api/docs`);
}
bootstrap();
