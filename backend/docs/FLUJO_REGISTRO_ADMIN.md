# Flujo de Registro de Administradores

## 📋 Descripción General

Sistema de registro de administradores con verificación de email y aprobación por superadministradores.

## 🔄 Flujo Completo (2 Pasos)

### **Paso 1: Registrar Solicitud**

`POST /api/v1/admin/register`

**¿Qué hace?**

1. Crea un usuario **inactivo** en la base de datos
2. Crea una solicitud de aprobación en estado **"pendiente"**
3. Genera un código de verificación de 6 dígitos (expira en 10 minutos)
4. Envía el código al email del solicitante

**Request Body:**

```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "password": "SecureP@ss123",
  "telefono": "+51 987654321",
  "fotoUrl": "https://example.com/foto.jpg",
  "mensaje": "Me gustaría administrar el sistema de asistencias"
}
```

**Response:**

```json
{
  "message": "Solicitud de administrador creada exitosamente. Se ha enviado un código de verificación a tu email.",
  "solicitudId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "juan@example.com",
  "estado": "pendiente",
  "fechaSolicitud": "2025-09-28T10:30:00.000Z",
  "diasExpiracion": 7
}
```

**Estado en la BD:**

- Usuario: `activo = false`, `emailVerificado = false`
- Solicitud: `estado = 'pendiente'`
- Código: Guardado en `t_codigos_verificacion`

---

### **Paso 2: Verificar Email**

`POST /api/v1/admin/verify-email`

**¿Qué hace?**

1. Valida el código de 6 dígitos
2. Marca el email como verificado (`emailVerificado = true`)
3. Busca **todos los superadministradores activos**
4. Envía un email de aprobación a **cada superadmin** con botones de aprobar/rechazar

**Request Body:**

```json
{
  "email": "juan@example.com",
  "code": "123456"
}
```

**Response:**

```json
{
  "message": "Email verificado exitosamente. Se ha enviado una notificación a 3 superadministrador(es) para su aprobación.",
  "verified": true
}
```

**Estado en la BD:**

- Usuario: `emailVerificado = true`
- Solicitud: Sigue en `estado = 'pendiente'`
- Código: Eliminado (ya usado)
- Emails: Enviados a todos los superadmins

---

## 📧 Emails Enviados

### Email 1: Código de Verificación (Al Solicitante)

**Enviado en:** Paso 1 - Al registrarse  
**Destinatario:** Email del solicitante  
**Contenido:**

```
Asunto: Código de verificación - Sistema de Asistencias

Hola [Nombre],

Tu código de verificación es: 123456

Este código expira en 10 minutos.

Equipo de Desarrollo
```

### Email 2: Solicitud de Aprobación (A TODOS los SuperAdmins)

**Enviado en:** Paso 2 - Al verificar email  
**Destinatarios:** TODOS los usuarios con rol `superadmin` activos  
**Contenido:** Hermoso HTML con:

- Datos del solicitante (nombre, email, teléfono, mensaje)
- Fecha de solicitud
- Botón verde "✅ Aprobar Solicitud" → `/superadmin/approve/{token}`
- Botón rojo "❌ Rechazar Solicitud" → `/superadmin/reject/{token}`

---

## 🔐 Seguridad

### Tokens de Aprobación

- Generados con `randomUUID()` (UUID v4)
- Único por solicitud
- Expiran en 7 días
- Usados en URLs de aprobación/rechazo

### Códigos de Verificación

- 6 dígitos aleatorios (100000 - 999999)
- Expiran en 10 minutos
- Eliminados después de usarse o expirar
- Un email puede tener solo un código activo

### Estados de Solicitud

- `pendiente`: Esperando aprobación de superadmin
- `aprobado`: Usuario activado y con permisos de admin
- `rechazado`: Solicitud rechazada, usuario eliminado

---

## ⚙️ Endpoints de SuperAdmin

### Aprobar Solicitud

`POST /api/v1/superadmin/approve/{token}`

**Headers:**

```
Authorization: Bearer {jwt_token}
```

**Response:**

```json
{
  "message": "Solicitud aprobada exitosamente. El usuario juan@example.com ahora tiene acceso como administrador."
}
```

**Cambios en BD:**

- Usuario: `activo = true`, `emailVerificado = true`
- Solicitud: `estado = 'aprobado'`, `fecha_respuesta = NOW()`

---

### Rechazar Solicitud

`POST /api/v1/superadmin/reject/{token}`

**Headers:**

```
Authorization: Bearer {jwt_token}
```

**Body (opcional):**

```json
{
  "motivoRechazo": "No cumple con los requisitos de experiencia"
}
```

**Response:**

```json
{
  "message": "Solicitud rechazada. El usuario juan@example.com ha sido notificado."
}
```

**Cambios en BD:**

- Solicitud: `estado = 'rechazado'`, `motivo_rechazo = "..."`
- Usuario: **ELIMINADO** (no queda registro)

---

## 🗃️ Tablas Involucradas

### `t_usuarios`

```sql
id BIGINT PRIMARY KEY
nombre VARCHAR(100)
email VARCHAR(100) UNIQUE
password VARCHAR(255)
telefono VARCHAR(20)
foto_url VARCHAR(255)
activo BOOLEAN DEFAULT FALSE          -- ❌ Inactivo hasta aprobación
email_verificado BOOLEAN DEFAULT FALSE -- ✅ Se marca en Paso 2
ip_registro VARCHAR(45)
user_agent VARCHAR(255)
created_at TIMESTAMP
```

### `t_solicitudes_admin`

```sql
id VARCHAR(36) PRIMARY KEY (UUID)
id_usuario BIGINT FK -> t_usuarios
token_aprobacion VARCHAR(36) UNIQUE -- Token para aprobar/rechazar
mensaje_solicitante TEXT           -- Mensaje opcional del solicitante
estado ENUM('pendiente', 'aprobado', 'rechazado')
fecha_solicitud TIMESTAMP DEFAULT NOW()
fecha_respuesta TIMESTAMP          -- Cuando se aprobó/rechazó
aprobado_por VARCHAR(36)           -- ID del superadmin que aprobó
motivo_rechazo TEXT                -- Si fue rechazado
ip_solicitud VARCHAR(45)
user_agent VARCHAR(255)
```

### `t_codigos_verificacion`

```sql
id BIGINT PRIMARY KEY AUTO_INCREMENT
email VARCHAR(100)
code VARCHAR(6)                    -- Código de 6 dígitos
expires_at TIMESTAMP               -- Expira en 10 minutos
user_id BIGINT                     -- ID del usuario (puede ser NULL)
created_at TIMESTAMP
```

---

## 🧪 Ejemplo Completo

### 1. Usuario se registra

```bash
curl -X POST http://localhost:3000/api/v1/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "María García",
    "email": "maria@example.com",
    "password": "Secure123!",
    "telefono": "+51 912345678",
    "mensaje": "Quiero ayudar con la gestión de asistencias"
  }'
```

**Usuario recibe email con código:** `567890`

---

### 2. Usuario verifica su email

```bash
curl -X POST http://localhost:3000/api/v1/admin/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria@example.com",
    "code": "567890"
  }'
```

**TODOS los superadmins reciben email con botones de aprobación**

---

### 3. SuperAdmin aprueba desde el email o API

```bash
# Opción A: Click en botón del email → Redirige al frontend
# Opción B: Aprobar vía API

curl -X POST http://localhost:3000/api/v1/superadmin/approve/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**María ahora puede iniciar sesión como administradora ✅**

---

## ⏱️ Tiempos de Expiración

| Elemento                | Duración   | Acción al Expirar                             |
| ----------------------- | ---------- | --------------------------------------------- |
| Código de verificación  | 10 minutos | Se elimina, usuario debe registrarse de nuevo |
| Solicitud de aprobación | 7 días     | Limpieza automática (cron job)                |
| Token JWT               | 24 horas   | Usuario debe volver a iniciar sesión          |

---

## 🚨 Casos de Error

### Error: Email ya registrado

```json
{
  "statusCode": 409,
  "message": "El email ya está registrado en el sistema"
}
```

### Error: Código inválido

```json
{
  "statusCode": 400,
  "message": "Código de verificación inválido"
}
```

### Error: Código expirado

```json
{
  "statusCode": 400,
  "message": "El código de verificación ha expirado. Por favor, registra tu solicitud nuevamente."
}
```

### Error: Solicitud ya procesada

```json
{
  "statusCode": 400,
  "message": "La solicitud ya fue aprobado"
}
```

---

## 📝 Notas Importantes

1. **Email verificado ≠ Cuenta activa**: El email se verifica en el Paso 2, pero el usuario sigue inactivo hasta que un superadmin apruebe.

2. **Un código por email**: Si un usuario solicita otro código, el anterior se invalida.

3. **Notificación a TODOS los superadmins**: Cada superadmin recibe su propio email. Si hay 5 superadmins, se envían 5 emails.

4. **Token único por solicitud**: Cada solicitud tiene su propio token de aprobación. No se reutilizan.

5. **Limpieza automática**: Un cron job elimina solicitudes pendientes de más de 7 días y sus usuarios asociados.

6. **Frontend URLs**: Los botones de aprobar/rechazar apuntan a `FRONTEND_URL` (configurado en `.env`).

---

## 🎯 Ventajas de este Flujo

✅ **Intuitivo**: Usuario completa un formulario, verifica su email, y espera aprobación (flujo estándar)  
✅ **Seguro**: Email verificado antes de notificar a superadmins (evita spam)  
✅ **Escalable**: Funciona con cualquier número de superadmins  
✅ **Confiable**: Si falla un email, continúa con los demás  
✅ **Limpio**: Código duplicado eliminado, solo 2 endpoints en AdminController
