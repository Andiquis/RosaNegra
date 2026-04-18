# 📋 FLUJO COMPLETO DE REGISTRO DE USUARIOS

**Fecha:** 19 de noviembre de 2025  
**Sistema:** RosaNegra Backend - Módulo de Usuarios  
**Versión:** 2.0 (Con detección inteligente y limpieza automática)

---

## 🎯 Resumen Ejecutivo

El sistema de registro ahora implementa el **flujo completo del diagrama**, incluyendo:

✅ Detección inteligente de cuentas existentes  
✅ Sistema de límite de reenvíos (3 intentos)  
✅ Bloqueo temporal de 24 horas  
✅ Limpieza automática de cuentas no verificadas (3 días)  
✅ Respuestas contextuales según el estado de la cuenta

---

## 🔄 Flujo de Registro Completo

### **1. Usuario Nuevo (Happy Path)**

```mermaid
POST /users/register
  ↓
¿Email existe? → NO
  ↓
Crear usuario (emailVerificado=false)
  ↓
Generar código de 6 dígitos (10 min)
  ↓
Enviar email de verificación
  ↓
Response 201: { userId, email, requiresVerification: true }
```

**Request:**

```json
POST /api/v1/users/register
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "password": "Password123!",
  "telefono": "+51987654321"
}
```

**Response (201 Created):**

```json
{
  "message": "Usuario registrado exitosamente. Revisa tu email para el código de verificación.",
  "userId": "123",
  "email": "juan@example.com",
  "requiresVerification": true
}
```

---

### **2. Cuenta Manual Verificada (Ya Existe)**

```mermaid
POST /users/register
  ↓
¿Email existe? → SÍ
  ↓
¿Es OAuth? → NO
  ↓
¿Verificado? → SÍ
  ↓
Response 200: { requiresLogin: true }
```

**Request:**

```json
POST /api/v1/users/register
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",  // Ya registrado y verificado
  "password": "Password123!"
}
```

**Response (200 OK):**

```json
{
  "message": "Ya tienes una cuenta. Por favor, inicia sesión.",
  "requiresLogin": true,
  "accountType": "manual",
  "email": "juan@example.com"
}
```

**Acción del Frontend:**  
Redirigir al usuario a `/login` con el email prellenado.

---

### **3. Cuenta Manual NO Verificada (Reenvío Automático)**

```mermaid
POST /users/register
  ↓
¿Email existe? → SÍ
  ↓
¿Es OAuth? → NO
  ↓
¿Verificado? → NO
  ↓
¿Más de 3 días? → NO
  ↓
¿Bloqueado? → NO
  ↓
Incrementar intentosReenvio (1, 2, 3)
  ↓
¿Intentos >= 3? → NO
  ↓
Reenviar código
  ↓
Response 200: { codeResent: true, reenviosRestantes }
```

**Request:**

```json
POST /api/v1/users/register
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",  // Registrado pero NO verificado
  "password": "Password123!"
}
```

**Response (200 OK):**

```json
{
  "message": "Cuenta existente no verificada. Se reenvió el código.",
  "requiresVerification": true,
  "userId": "123",
  "email": "juan@example.com",
  "codeResent": true,
  "reenviosRealizados": 1,
  "reenviosRestantes": 2
}
```

**Acción del Frontend:**  
Mostrar modal de verificación y advertir sobre intentos restantes.

---

### **4. Cuenta NO Verificada con 3+ Intentos (Bloqueada)**

```mermaid
POST /users/register
  ↓
¿Email existe? → SÍ
  ↓
¿Verificado? → NO
  ↓
¿Bloqueado? → NO
  ↓
Incrementar intentosReenvio (3)
  ↓
¿Intentos >= 3? → SÍ
  ↓
Bloquear cuenta 24 horas
  ↓
Response 400: { blocked: true, blockedUntil }
```

**Response (400 Bad Request):**

```json
{
  "message": "Límite de reenvíos alcanzado. Cuenta bloqueada 24 horas.",
  "blocked": true,
  "blockedUntil": "2025-11-20T15:30:00Z",
  "hoursRemaining": 24,
  "explanation": "Has excedido el límite de intentos de verificación. Por seguridad, tu cuenta estará bloqueada durante 24 horas."
}
```

**Acción del Frontend:**  
Mostrar mensaje de error con cuenta regresiva hasta el desbloqueo.

---

### **5. Cuenta NO Verificada con Bloqueo Activo**

```mermaid
POST /users/register
  ↓
¿Email existe? → SÍ
  ↓
¿Verificado? → NO
  ↓
¿Bloqueado? → SÍ (bloqueadoReenvioHasta > ahora)
  ↓
Response 400: { blocked: true, hoursRemaining }
```

**Response (400 Bad Request):**

```json
{
  "message": "Demasiados intentos. Cuenta bloqueada temporalmente.",
  "blocked": true,
  "blockedUntil": "2025-11-20T15:30:00Z",
  "hoursRemaining": 23,
  "explanation": "Por seguridad, tu cuenta ha sido bloqueada. Intenta nuevamente en 23 horas."
}
```

---

### **6. Cuenta NO Verificada Expirada (Más de 3 Días)**

```mermaid
POST /users/register
  ↓
¿Email existe? → SÍ
  ↓
¿Verificado? → NO
  ↓
¿Más de 3 días? → SÍ
  ↓
Eliminar cuenta expirada
  ↓
Crear usuario nuevo
  ↓
Response 201: (como nuevo usuario)
```

**Request:**

```json
POST /api/v1/users/register
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",  // Cuenta de hace 4 días sin verificar
  "password": "Password123!"
}
```

**Response (201 Created):**

```json
{
  "message": "Usuario registrado exitosamente. Revisa tu email para el código de verificación.",
  "userId": "456", // Nuevo ID
  "email": "juan@example.com",
  "requiresVerification": true
}
```

**Nota:** La cuenta anterior fue eliminada automáticamente.

---

### **7. Cuenta OAuth Existente**

```mermaid
POST /users/register
  ↓
¿Email existe? → SÍ
  ↓
¿Es OAuth? → SÍ (proveedorOauth != null)
  ↓
Response 200: { accountType: 'oauth', canUpgrade: true }
```

**Request:**

```json
POST /api/v1/users/register
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",  // Registrado con Google
  "password": "Password123!"
}
```

**Response (200 OK):**

```json
{
  "message": "Ya tienes cuenta con google. ¿Deseas actualizar a manual?",
  "accountType": "oauth",
  "proveedor": "google",
  "canUpgrade": true,
  "email": "juan@example.com"
}
```

**Acción del Frontend:**  
Ofrecer opciones:

1. Iniciar sesión con Google
2. Vincular cuenta manual (migración)

---

## 📧 Endpoint: Reenvío Manual de Código

### **POST /users/resend-verification**

Permite al usuario solicitar manualmente un nuevo código.

#### **Caso 1: Reenvío Exitoso**

**Request:**

```json
POST /api/v1/users/resend-verification
{
  "email": "juan@example.com"
}
```

**Response (200 OK):**

```json
{
  "message": "Código de verificación reenviado exitosamente. Revisa tu email.",
  "reenviosRealizados": 1,
  "reenviosRestantes": 2,
  "warning": null
}
```

#### **Caso 2: Segundo Reenvío (Advertencia)**

**Response (200 OK):**

```json
{
  "message": "Código de verificación reenviado exitosamente. Revisa tu email.",
  "reenviosRealizados": 2,
  "reenviosRestantes": 1,
  "warning": "Ten cuidado, solo te queda 1 intento más antes del bloqueo."
}
```

#### **Caso 3: Tercer Reenvío (Último Intento)**

**Response (200 OK):**

```json
{
  "message": "Código de verificación reenviado exitosamente. Revisa tu email.",
  "reenviosRealizados": 3,
  "reenviosRestantes": 0,
  "warning": "Este fue tu último intento. Tu cuenta será bloqueada si intentas reenviar nuevamente."
}
```

#### **Caso 4: Cuarto Intento (Bloqueado)**

**Response (400 Bad Request):**

```json
{
  "message": "Límite de reenvíos alcanzado. Cuenta bloqueada 24 horas.",
  "blocked": true,
  "blockedUntil": "2025-11-20T15:30:00Z",
  "hoursRemaining": 24,
  "explanation": "Has excedido el límite de intentos de verificación. Por seguridad, tu cuenta estará bloqueada durante 24 horas."
}
```

---

## 🤖 Sistema de Limpieza Automática

### **CleanupService - Cron Jobs**

#### **1. Eliminar Cuentas No Verificadas (Diario a las 2:00 AM)**

```typescript
@Cron(CronExpression.EVERY_DAY_AT_2AM)
async deleteUnverifiedAccounts()
```

**Criterios de eliminación:**

- `emailVerificado = false`
- `proveedorOauth IS NULL` (solo cuentas manuales)
- `fechaCreacion < (HOY - 3 días)`

**Acción:**

1. Elimina códigos de verificación asociados
2. Elimina el usuario
3. Registra en logs los emails eliminados

**Log:**

```
✅ Eliminadas 15 cuentas no verificadas expiradas.
Emails eliminados: user1@example.com, user2@example.com, ...
```

---

#### **2. Eliminar Códigos Expirados (Cada Hora)**

```typescript
@Cron(CronExpression.EVERY_HOUR)
async deleteExpiredVerificationCodes()
```

**Criterios:**

- `expiresAt < NOW()`

**Acción:**
Elimina códigos de verificación que ya expiraron (más de 10 minutos).

**Log:**

```
✅ Eliminados 42 códigos de verificación expirados.
```

---

#### **3. Desbloquear Cuentas (Cada 6 Horas)**

```typescript
@Cron(CronExpression.EVERY_6_HOURS)
async unlockExpiredBlocks()
```

**Criterios:**

- `bloqueadoReenvioHasta < NOW()`
- `bloqueadoReenvioHasta IS NOT NULL`

**Acción:**

1. Establece `bloqueadoReenvioHasta = NULL`
2. Resetea `intentosReenvioVerificacion = 0`

**Log:**

```
✅ Desbloqueadas 8 cuentas con bloqueo temporal expirado.
```

---

## 🗃️ Cambios en Base de Datos

### **Nuevos Campos en `t_usuarios`:**

```sql
ALTER TABLE t_usuarios
ADD COLUMN intentos_reenvio_verificacion INT DEFAULT 0
  COMMENT 'Contador de intentos de reenvío de código de verificación',
ADD COLUMN ultimo_reenvio_verificacion TIMESTAMP NULL
  COMMENT 'Fecha del último reenvío de código de verificación',
ADD COLUMN bloqueado_reenvio_hasta TIMESTAMP NULL
  COMMENT 'Fecha hasta la cual está bloqueado el reenvío (después de 3 intentos)';
```

**Archivo de migración:** `/db/add_campos_control_reenvio.sql`

---

## 📊 Tabla de Estados de Cuenta

| Estado                               | emailVerificado | proveedorOauth   | Acción en Registro              |
| ------------------------------------ | --------------- | ---------------- | ------------------------------- |
| **Nuevo usuario**                    | -               | -                | Crear cuenta, enviar código     |
| **Manual verificado**                | `true`          | `null`           | Redirigir a login               |
| **Manual no verificado (< 3 días)**  | `false`         | `null`           | Reenviar código automáticamente |
| **Manual no verificado (>= 3 días)** | `false`         | `null`           | Eliminar y crear nuevo          |
| **OAuth existente**                  | `true`          | `'google'`, etc. | Ofrecer migración a manual      |

---

## 🔒 Sistema de Bloqueos

### **Contador de Intentos:**

```typescript
intentosReenvioVerificacion: 0, 1, 2, 3, ...
```

### **Límites:**

| Intentos | Acción                           |
| -------- | -------------------------------- |
| 1        | ✅ Reenviar código               |
| 2        | ⚠️ Reenviar código + advertencia |
| 3        | 🔒 Bloquear cuenta 24 horas      |
| 4+       | ❌ Rechazar (cuenta bloqueada)   |

### **Desbloqueo:**

**Automático:** Cron job cada 6 horas  
**Manual:** No disponible (debe esperar)

---

## 🎨 Guía de Frontend

### **Manejo de Respuestas:**

```typescript
// Registro de usuario
const response = await fetch('/api/v1/users/register', {
  method: 'POST',
  body: JSON.stringify({ nombre, email, password }),
});

const data = await response.json();

// Caso 1: Usuario nuevo
if (data.requiresVerification) {
  showVerificationModal(data.userId, data.email);
}

// Caso 2: Cuenta verificada
if (data.requiresLogin) {
  redirectToLogin(data.email);
}

// Caso 3: Código reenviado
if (data.codeResent) {
  showVerificationModal(data.userId, data.email);
  showWarning(`${data.reenviosRestantes} intentos restantes`);
}

// Caso 4: Bloqueado
if (data.blocked) {
  showError(`Bloqueado por ${data.hoursRemaining} horas`);
  disableForm();
}

// Caso 5: OAuth existente
if (data.accountType === 'oauth') {
  showOptions([
    { label: `Iniciar con ${data.proveedor}`, action: oauthLogin },
    { label: 'Vincular cuenta manual', action: linkAccounts },
  ]);
}
```

---

## 🧪 Testing

### **Probar Flujo Completo:**

```bash
# 1. Registrar usuario nuevo
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test User","email":"test@example.com","password":"Test123!"}'

# 2. Intentar registrar nuevamente (código reenviado)
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test User","email":"test@example.com","password":"Test123!"}'

# 3. Repetir 3 veces para bloquear
# ...

# 4. Ver estadísticas de limpieza (requiere endpoint adicional)
# GET /api/v1/cleanup/stats
```

---

## 📝 Resumen de Archivos Modificados

### **Entities:**

- ✅ `src/users/entities/user.entity.ts` - Nuevos campos de control

### **Services:**

- ✅ `src/users/users.service.ts` - Lógica de detección inteligente
- ✅ `src/cleanup/cleanup.service.ts` - Cron jobs de limpieza

### **Controllers:**

- ✅ `src/users/users.controller.ts` - Documentación actualizada

### **DTOs:**

- ✅ `src/users/dto/register-context-response.dto.ts` - Respuestas contextuales

### **Modules:**

- ✅ `src/cleanup/cleanup.module.ts` - Módulo de limpieza
- ✅ `src/app.module.ts` - Registro de CleanupModule

### **Database:**

- ✅ `db/add_campos_control_reenvio.sql` - Migración SQL

---

## ✅ Checklist de Implementación

- [x] Agregar campos de control de reenvíos a User entity
- [x] Crear migración de base de datos
- [x] Refactorizar lógica de registro con detección inteligente
- [x] Implementar sistema de límite de reenvíos (3 intentos)
- [x] Crear DTOs de respuesta contextuales
- [x] Crear servicio de limpieza automática (CleanupService)
- [x] Actualizar controller con nuevas respuestas
- [x] Documentar nuevos flujos
- [x] Instalar @nestjs/schedule
- [x] Registrar CleanupModule en AppModule

---

## 🚀 Próximos Pasos (Fuera de Alcance Actual)

1. **Integración OAuth completa:**
   - Passport strategies para Google/Facebook
   - Endpoints de callback OAuth
   - Vincular cuentas OAuth a manuales

2. **Dashboard de administración:**
   - Endpoint `/cleanup/stats` (estadísticas)
   - Endpoint `/cleanup/manual` (limpieza manual)
   - Visualización de cuentas bloqueadas

3. **Notificaciones:**
   - Email cuando cuenta es bloqueada
   - Email cuando cuenta será eliminada (2 días de aviso)
   - SMS para verificación alternativa

4. **Métricas:**
   - Tasa de verificación de usuarios
   - Cuentas eliminadas por mes
   - Bloqueos por día

---

## 🔗 Referencias

- **Diagrama original:** Ver imagen adjunta (`Registro de usuarios`)
- **Flujo OAuth:** Pendiente de implementar
- **Documentación NestJS Schedule:** https://docs.nestjs.com/techniques/task-scheduling

---

**Implementado por:** GitHub Copilot  
**Fecha:** 19 de noviembre de 2025  
**Estado:** ✅ Completado y funcional
