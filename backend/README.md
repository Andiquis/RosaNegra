# 🌹 RosaNegra Backend - Sistema de Asistencia de Trabajadores

**Framework:** NestJS 11.x  
**Base de datos:** MySQL 8.x con TypeORM  
**Versión:** 1.0.0  
**Fecha:** Noviembre 2025

---

## 📋 Descripción

Backend del sistema RosaNegra para gestión de asistencia de trabajadores. Implementado con NestJS, incluye autenticación, verificación de email, gestión de usuarios y roles.

---

## ✅ Módulos Implementados

### 1. 📝 Registro de Usuarios

- Registro con validación de datos
- Verificación de email con código de 6 dígitos
- Asignación automática de rol "usuario"
- Plantillas HTML profesionales para emails
- Rate limiting por seguridad

**Endpoints:**

- `POST /api/v1/users/register` - Registrar usuario
- `POST /api/v1/users/verify-email` - Verificar email
- `POST /api/v1/users/resend-verification` - Reenviar código

📖 **Documentación completa:** [docs/registro-usuarios.md](docs/registro-usuarios.md)

---

## 🚀 Instalación

### 1. Instalar Dependencias

```bash
pnpm install
```

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales
```

### 3. Ejecutar Script SQL

```bash
mysql -u root -p db_xqasis < db/add_verification_codes_table.sql
```

### 4. Verificar Instalación

```bash
./verify-setup.sh
```

---

## 🔧 Configuración (.env)

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=tu_password
DB_NAME=db_xqasis

# Email (Gmail)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=tu-email@gmail.com
MAIL_PASSWORD=tu-app-password

# App
PORT=3000
FRONTEND_URL=http://localhost:4200
```

**Nota:** Para Gmail, necesitas generar una [contraseña de aplicación](https://support.google.com/accounts/answer/185833).

---

## 🏃 Ejecutar el Proyecto

```bash
# Desarrollo (con hot-reload)
pnpm start:dev

# Producción
pnpm build
pnpm start:prod

# Tests
pnpm test
```

**URL:** http://localhost:3000  
**API:** http://localhost:3000/api/v1

---

## 📚 Documentación

| Documento                                         | Descripción                               |
| ------------------------------------------------- | ----------------------------------------- |
| [registro-usuarios.md](docs/registro-usuarios.md) | Documentación técnica completa del módulo |
| [QUICKSTART.md](docs/QUICKSTART.md)               | Guía de inicio rápido                     |
| [API-REQUESTS.md](docs/API-REQUESTS.md)           | Ejemplos de requests con cURL/Postman     |
| [INDICE-ARCHIVOS.md](docs/INDICE-ARCHIVOS.md)     | Índice de todos los archivos creados      |

---

## 🏗️ Estructura del Proyecto

```
backend/
├── src/
│   ├── config/              # Configuraciones (DB, Email)
│   ├── users/               # Módulo de usuarios
│   │   ├── dto/            # Data Transfer Objects
│   │   ├── entities/       # Entidades TypeORM
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── mail/                # Módulo de email
│   ├── app.module.ts
│   └── main.ts
├── db/                      # Scripts SQL
├── docs/                    # Documentación
├── .env                     # Variables de entorno
└── verify-setup.sh          # Script de verificación
```

---

## 🔐 Seguridad

- ✅ Contraseñas hasheadas con bcrypt
- ✅ Rate limiting por IP
- ✅ Validación estricta de datos
- ✅ CORS configurado
- ✅ Códigos de verificación de un solo uso
- ✅ Expiración automática (10 min)

---

## 🧪 Probar API

### Registro de Usuario

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "password": "Secure123!"
  }'
```

### Verificar Email

```bash
curl -X POST http://localhost:3000/api/v1/users/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "code": "123456"
  }'
```

---

## 📦 Tecnologías

| Dependencia       | Versión | Propósito           |
| ----------------- | ------- | ------------------- |
| @nestjs/core      | 11.x    | Framework base      |
| @nestjs/typeorm   | 11.x    | Integración TypeORM |
| typeorm           | 0.3.x   | ORM para MySQL      |
| mysql2            | 3.x     | Driver MySQL        |
| bcrypt            | 6.x     | Hash de contraseñas |
| nodemailer        | 7.x     | Envío de emails     |
| class-validator   | 0.14.x  | Validación de DTOs  |
| @nestjs/throttler | 6.x     | Rate limiting       |

---

## 🔜 Roadmap

### Fase 2: Autenticación

- [ ] Login con JWT
- [ ] Refresh tokens
- [ ] Guards de autorización

### Fase 3: Gestión de Asistencia

- [ ] Registro de entrada/salida
- [ ] Cálculo de horas trabajadas
- [ ] Reportes de asistencia

### Fase 4: Módulos Adicionales

- [ ] Gestión de empresas y sucursales
- [ ] Gestión de personal
- [ ] Permisos y licencias
- [ ] Dashboard y estadísticas

---

## 🐛 Solución de Problemas

### Email no llega

- Verifica credenciales en .env
- Usa contraseña de aplicación de Gmail
- Revisa carpeta de SPAM

### Error de conexión a DB

- Verifica que MySQL esté corriendo
- Revisa credenciales en .env
- Asegúrate que la base de datos existe

### Ver más

📖 [docs/registro-usuarios.md](docs/registro-usuarios.md) - Sección "Solución de Problemas"

---

## 👥 Roles del Sistema

| Rol               | Descripción               | Asignación                |
| ----------------- | ------------------------- | ------------------------- |
| usuario           | Usuario básico registrado | Automática al registrarse |
| admin             | Administrador del sistema | Manual                    |
| superadmin        | Super administrador       | Manual                    |
| cliente           | Cliente con compras       | Automática/Manual         |
| _otros 40+ roles_ | Ver base de datos         | Manual                    |

---

## 📊 Estado del Proyecto

✅ Backend NestJS configurado  
✅ Módulo de registro implementado  
✅ Sistema de emails funcional  
✅ Documentación completa  
⏳ Frontend en desarrollo  
⏳ Módulos adicionales pendientes

---

## 📞 Soporte

- **Documentación:** Ver carpeta `docs/`
- **Verificación:** Ejecutar `./verify-setup.sh`
- **Issues:** Revisar logs en consola

---

## 📄 Licencia

UNLICENSED - Uso privado

---

**Desarrollado con ❤️ usando NestJS**  
**Sistema RosaNegra © 2025**
$ pnpm run test

# e2e tests

$ pnpm run test:e2e

# test coverage

$ pnpm run test:cov

````

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
````

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
