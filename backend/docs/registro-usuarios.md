# 📋 Módulo de Registro de Usuarios - RosaNegra

## 🎯 Descripción General

Módulo completo de registro de usuarios con verificación de email implementado en NestJS. El sistema envía un código de 6 dígitos al correo electrónico del usuario para validar su identidad.

---

## 📦 Dependencias Instaladas

```bash
pnpm add @nestjs/config @nestjs/typeorm typeorm mysql2 bcrypt class-validator class-transformer nodemailer @nestjs/throttler
pnpm add -D @types/bcrypt @types/nodemailer
```

---

## 🗂️ Estructura del Proyecto

```
backend/
├── src/
│   ├── config/
│   │   ├── database.config.ts      # Configuración de TypeORM/MySQL
│   │   └── mail.config.ts          # Configuración de Nodemailer
│   ├── users/
│   │   ├── dto/
│   │   │   ├── register-user.dto.ts       # DTO para registro
│   │   │   ├── verify-email.dto.ts        # DTO para verificación
│   │   │   └── resend-verification.dto.ts # DTO para reenvío
│   │   ├── entities/
│   │   │   ├── user.entity.ts             # Entidad Usuario
│   │   │   ├── role.entity.ts             # Entidad Rol
│   │   │   └── verification-code.entity.ts # Entidad Código
│   │   ├── users.controller.ts     # Controlador REST
│   │   ├── users.service.ts        # Lógica de negocio
│   │   └── users.module.ts         # Módulo de usuarios
│   ├── mail/
│   │   ├── mail.service.ts         # Servicio de email
│   │   └── mail.module.ts          # Módulo de email
│   ├── app.module.ts               # Módulo principal
│   └── main.ts                     # Bootstrap de la app
├── db/
│   └── add_verification_codes_table.sql  # SQL para tabla de códigos
├── .env                            # Variables de entorno
└── .env.example                    # Ejemplo de configuración
```

---

## 🔧 Configuración

### 1. Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto `backend/`:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=tu_password
DB_NAME=db_xqasis

# App Configuration
PORT=3000
NODE_ENV=development

# Email Configuration (Gmail)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER=tu-email@gmail.com
MAIL_PASSWORD=tu-app-password
MAIL_FROM="RosaNegra <noreply@rosanegra.com>"

# Frontend URL
FRONTEND_URL=http://localhost:4200

# Security
VERIFICATION_CODE_EXPIRATION=600000
# 10 minutos (600000 ms)
```

### 2. Configurar Gmail (Si usas Gmail)

1. Ir a tu cuenta de Google
2. Activar **Verificación en 2 pasos**
3. Generar una **Contraseña de aplicación**:
   - Google Account → Security → 2-Step Verification → App passwords
   - Seleccionar "Mail" y "Other (Custom name)"
   - Copiar la contraseña generada (16 caracteres)
   - Usarla en `MAIL_PASSWORD`

### 3. Ejecutar Script SQL

Ejecuta el script para crear la tabla de códigos de verificación:

```bash
mysql -u root -p db_xqasis < backend/db/add_verification_codes_table.sql
```

O importa manualmente en tu gestor de base de datos (phpMyAdmin, MySQL Workbench, etc.)

---

## 🚀 Uso de los Endpoints

### Base URL

```
http://localhost:3000/api/v1
```

---

### 1. 📝 Registrar Usuario

**Endpoint:** `POST /api/v1/users/register`

**Headers:**

```
Content-Type: application/json
```

**Body:**

```json
{
  "nombre": "Juan Pérez",
  "email": "juan.perez@example.com",
  "password": "MiPassword123!",
  "telefono": "+51 987654321",
  "fotoUrl": "https://example.com/avatar.jpg"
}
```

**Validaciones:**

- `nombre`: Mínimo 3 caracteres, máximo 200
- `email`: Debe ser un email válido
- `password`: Mínimo 8 caracteres, debe contener mayúscula, minúscula y número/símbolo
- `telefono`: Opcional, solo números, espacios, guiones, paréntesis o +
- `fotoUrl`: Opcional, debe ser una URL válida

**Respuesta Exitosa (201):**

```json
{
  "message": "Usuario registrado exitosamente. Revisa tu email para el código de verificación.",
  "userId": "1",
  "email": "juan.perez@example.com",
  "requiresVerification": true
}
```

**Errores Posibles:**

- `409 Conflict`: El email ya está registrado
- `400 Bad Request`: Validación de datos fallida
- `429 Too Many Requests`: Demasiados intentos (límite: 5/minuto)

---

### 2. ✅ Verificar Email

**Endpoint:** `POST /api/v1/users/verify-email`

**Headers:**

```
Content-Type: application/json
```

**Body:**

```json
{
  "email": "juan.perez@example.com",
  "code": "123456"
}
```

**Validaciones:**

- `email`: Debe ser un email válido
- `code`: Exactamente 6 caracteres

**Respuesta Exitosa (200):**

```json
{
  "message": "¡Email verificado exitosamente! Ya puedes iniciar sesión.",
  "emailVerificado": true
}
```

**Errores Posibles:**

- `404 Not Found`: Usuario no encontrado
- `400 Bad Request`: Código inválido o expirado
- `400 Bad Request`: Email ya verificado
- `429 Too Many Requests`: Demasiados intentos (límite: 10/minuto)

---

### 3. 🔄 Reenviar Código de Verificación

**Endpoint:** `POST /api/v1/users/resend-verification`

**Headers:**

```
Content-Type: application/json
```

**Body:**

```json
{
  "email": "juan.perez@example.com"
}
```

**Respuesta Exitosa (200):**

```json
{
  "message": "Código de verificación reenviado exitosamente. Revisa tu email."
}
```

**Errores Posibles:**

- `404 Not Found`: Usuario no encontrado
- `400 Bad Request`: Email ya verificado
- `429 Too Many Requests`: Demasiados intentos (límite: 3/minuto)

---

## 🧪 Probar con cURL

### Registro:

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan.perez@example.com",
    "password": "MiPassword123!",
    "telefono": "+51 987654321"
  }'
```

### Verificación:

```bash
curl -X POST http://localhost:3000/api/v1/users/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan.perez@example.com",
    "code": "123456"
  }'
```

### Reenviar código:

```bash
curl -X POST http://localhost:3000/api/v1/users/resend-verification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan.perez@example.com"
  }'
```

---

## 🔒 Características de Seguridad

1. **Rate Limiting**: Límites de peticiones por IP
   - Registro: 5 intentos/minuto
   - Verificación: 10 intentos/minuto
   - Reenvío: 3 intentos/minuto

2. **Hash de Contraseñas**: bcrypt con salt de 10 rondas

3. **Validación Estricta**:
   - DTOs con class-validator
   - Whitelist activado (ignora campos extra)
   - Transformación automática de tipos

4. **Código de Verificación**:
   - 6 dígitos aleatorios
   - Expira en 10 minutos
   - Uso único (no reutilizable)
   - Invalidación de códigos anteriores al reenviar

5. **CORS Configurado**: Solo permite origen del frontend

---

## 📧 Plantillas de Email

### Email de Verificación

- Diseño responsive
- Código destacado visualmente
- Indicador de expiración (10 minutos)
- Estilo moderno con gradientes

### Email de Bienvenida

- Se envía después de verificar
- Botón para iniciar sesión
- Diseño profesional

---

## 🎨 Flujo Completo

```
1. Usuario completa formulario de registro
   ↓
2. Backend valida datos y crea usuario
   ↓
3. Se asigna rol "usuario" por defecto
   ↓
4. Se genera código de 6 dígitos
   ↓
5. Se envía email con el código
   ↓
6. Usuario recibe email y copia código
   ↓
7. Usuario ingresa código en portal
   ↓
8. Backend valida código y expira
   ↓
9. Usuario marcado como verificado
   ↓
10. Se envía email de bienvenida
   ↓
11. Usuario puede iniciar sesión ✅
```

---

## 🐛 Solución de Problemas

### Error: "Cannot send email"

- Verifica credenciales de Gmail
- Asegúrate de usar contraseña de aplicación (no la contraseña normal)
- Verifica que MAIL_USER y MAIL_PASSWORD estén correctos

### Error: "Connection refused" (Base de datos)

- Verifica que MySQL esté corriendo
- Revisa DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD
- Asegúrate que la base de datos `db_xqasis` exista

### Email no llega

- Revisa carpeta de SPAM
- Verifica que el email en .env sea correcto
- Revisa logs del servidor: `pnpm start:dev`

### Código expirado

- El código expira en 10 minutos
- Usar endpoint de reenvío para obtener uno nuevo

---

## 🚀 Comandos para Iniciar

```bash
# Desarrollo (con hot-reload)
cd backend
pnpm start:dev

# Producción
pnpm build
pnpm start:prod

# Ver logs en tiempo real
pnpm start:dev | grep -E "(Usuario|Email|Error)"
```

---

## 📝 Notas Importantes

1. **Rol por Defecto**: Todos los usuarios registrados reciben el rol "usuario" automáticamente

2. **Email NO Verificado**: Los usuarios pueden registrarse pero NO pueden usar el sistema hasta verificar su email

3. **Expiración de Códigos**: Los códigos expiran en 10 minutos (configurable en .env)

4. **IP y User-Agent**: Se registran para auditoría de seguridad

5. **Validación de Password**: Debe cumplir:
   - Mínimo 8 caracteres
   - Al menos 1 mayúscula
   - Al menos 1 minúscula
   - Al menos 1 número o símbolo especial

---

## ✅ Checklist de Implementación

- [x] Instalación de dependencias
- [x] Configuración de base de datos
- [x] Entidades y relaciones
- [x] DTOs con validaciones
- [x] Servicio de email
- [x] Servicio de usuarios
- [x] Controlador REST
- [x] Rate limiting
- [x] CORS habilitado
- [x] Validación global
- [x] Scripts SQL
- [x] Documentación completa

---

## 🔜 Próximos Pasos (Fase 2)

- [ ] Login con JWT
- [ ] Recuperación de contraseña
- [ ] Refresh tokens
- [ ] OAuth 2.0 (Google, Facebook)
- [ ] 2FA (Autenticación de dos factores)
- [ ] Gestión de sesiones
- [ ] Bloqueo temporal por intentos fallidos

---

## 👨‍💻 Autor

**Sistema RosaNegra**  
Módulo de Registro con Verificación de Email  
Versión: 1.0.0  
Fecha: Noviembre 2025
