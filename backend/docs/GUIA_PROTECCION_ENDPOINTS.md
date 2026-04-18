# 🛡️ Sistema de Protección de Endpoints por Roles

## 📋 Descripción

Sistema completo para proteger endpoints según el **rol activo** del usuario autenticado. Valida contra el `rol_activo` que viene en el JWT, no contra todos los roles que tiene el usuario.

---

## 🔧 Componentes

### 1. **RolesGuard** - Guard Principal

Archivo: `src/auth/guards/roles.guard.ts`

Valida que el usuario tenga el rol requerido en su `rol_activo` del JWT.

### 2. **@Roles()** - Decorador

Archivo: `src/auth/decorators/roles.decorator.ts`

Define qué roles pueden acceder al endpoint.

### 3. **JwtAuthGuard** - Autenticación

Archivo: `src/auth/guards/jwt-auth.guard.ts`

Valida que el usuario esté autenticado (token JWT válido).

---

## 📚 Cómo Usar

### ✅ Caso 1: Endpoint solo para un rol específico

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth';

@Controller('admin')
export class AdminController {
  // Solo usuarios con rol_activo = "admin"
  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getDashboard() {
    return { message: 'Dashboard de Admin' };
  }
}
```

**¿Quién puede acceder?**

- ✅ Usuario logueado con `tipo_usuario: "admin"`
- ❌ Usuario logueado con `tipo_usuario: "usuario"` (aunque tenga rol admin disponible)

---

### ✅ Caso 2: Endpoint para múltiples roles (OR)

```typescript
@Controller('reports')
export class ReportsController {
  // Usuarios con rol_activo = "admin" O "superadmin"
  @Get('sales')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async getSalesReport() {
    return { message: 'Reporte de ventas' };
  }
}
```

**¿Quién puede acceder?**

- ✅ Usuario con `rol_activo: "admin"`
- ✅ Usuario con `rol_activo: "superadmin"`
- ❌ Usuario con `rol_activo: "usuario"`

---

### ✅ Caso 3: Endpoint solo para usuarios autenticados (sin restricción de rol)

```typescript
@Controller('profile')
export class ProfileController {
  // Cualquier usuario autenticado
  @Get('me')
  @UseGuards(JwtAuthGuard) // Solo autenticación, sin RolesGuard
  async getMyProfile(@CurrentUser() user) {
    return user;
  }
}
```

**¿Quién puede acceder?**

- ✅ Cualquier usuario autenticado, sin importar su rol

---

### ✅ Caso 4: Endpoint público (sin autenticación)

```typescript
@Controller('public')
export class PublicController {
  // Sin guards = público
  @Get('info')
  async getPublicInfo() {
    return { message: 'Información pública' };
  }
}
```

**¿Quién puede acceder?**

- ✅ Cualquier persona, incluso sin login

---

### ✅ Caso 5: Proteger todo el controlador

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth';

// Todos los endpoints requieren rol "superadmin"
@Controller('superadmin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('superadmin')
export class SuperAdminController {
  @Get('users')
  async listUsers() {
    return { message: 'Lista de usuarios' };
  }

  @Get('settings')
  async getSettings() {
    return { message: 'Configuración del sistema' };
  }
}
```

**Ambos endpoints requieren `rol_activo: "superadmin"`**

---

## 🔐 Validación del Guard

### Flujo de Validación

```
Request → JwtAuthGuard → RolesGuard → Endpoint
          ↓              ↓
          ✅ Token       ✅ rol_activo correcto
          válido
```

### Ejemplo Real

**Usuario en BD:**

```json
{
  "id": "123",
  "email": "user@test.com",
  "roles": [{ "nombre": "usuario" }, { "nombre": "admin" }]
}
```

**Se loguea como admin:**

```bash
POST /api/v1/auth/login
{
  "email": "user@test.com",
  "password": "pass",
  "tipo_usuario": "admin"
}
```

**JWT generado contiene:**

```json
{
  "sub": "123",
  "email": "user@test.com",
  "roles": ["usuario", "admin"],
  "rol_activo": "admin"  ← Esto es lo que valida RolesGuard
}
```

**Intenta acceder a endpoints:**

| Endpoint            | Roles Requeridos                | ¿Puede acceder? | Razón                                 |
| ------------------- | ------------------------------- | --------------- | ------------------------------------- |
| `/admin/dashboard`  | `@Roles('admin')`               | ✅ SÍ           | `rol_activo = "admin"`                |
| `/user/profile`     | `@Roles('usuario')`             | ❌ NO           | `rol_activo = "admin"` (no "usuario") |
| `/superadmin/users` | `@Roles('superadmin')`          | ❌ NO           | No tiene ese rol activo               |
| `/reports/sales`    | `@Roles('admin', 'superadmin')` | ✅ SÍ           | Tiene "admin"                         |

---

## ❌ Mensajes de Error

### 1. Usuario no autenticado

```json
{
  "statusCode": 403,
  "message": "Usuario no autenticado",
  "error": "Forbidden"
}
```

### 2. Rol activo no coincide

```json
{
  "statusCode": 403,
  "message": "Acceso denegado. Se requiere uno de estos roles: [admin]. Tu rol activo es: 'usuario'",
  "error": "Forbidden"
}
```

### 3. Token inválido/expirado

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

---

## 🎯 Mejores Prácticas

### ✅ DO - Hacer

```typescript
// ✅ Usar ambos guards juntos
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')

// ✅ Proteger controlador completo si todos los endpoints tienen mismo rol
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')

// ✅ Múltiples roles = OR (al menos uno)
@Roles('admin', 'superadmin', 'moderador')

// ✅ Importar desde barrel export
import { JwtAuthGuard, RolesGuard, Roles } from '../auth';
```

### ❌ DON'T - No Hacer

```typescript
// ❌ Usar RolesGuard sin JwtAuthGuard
@UseGuards(RolesGuard)  // Falta JwtAuthGuard
@Roles('admin')

// ❌ Hardcodear roles en lógica
if (user.rol_activo === 'admin') { ... }  // Usar el guard en su lugar

// ❌ Verificar contra user.roles en lugar de rol_activo
if (user.roles.includes('admin')) { ... }  // INCORRECTO
```

---

## 🧪 Testing

### Probar protección de endpoint

```bash
# 1. Login como admin
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "pass",
    "tipo_usuario": "admin"
  }'

# Response: { accessToken: "...", ... }

# 2. Acceder a endpoint protegido
curl http://localhost:3000/api/v1/admin/dashboard \
  -H "Authorization: Bearer {accessToken}"

# ✅ Si tiene el rol: 200 OK
# ❌ Si no tiene el rol: 403 Forbidden
```

---

## 🔍 Debugging

### Ver el rol activo del usuario en un endpoint

```typescript
@Get('test')
@UseGuards(JwtAuthGuard)
async test(@CurrentUser() user) {
  console.log('Rol activo:', user.rol_activo);
  console.log('Roles disponibles:', user.roles_disponibles);
  return { rol_activo: user.rol_activo };
}
```

### Ver qué roles requiere un endpoint

El guard mostrará en el error:

```
"Se requiere uno de estos roles: [admin, superadmin]"
```

---

## 📦 Archivos Creados

```
src/auth/
├── guards/
│   ├── jwt-auth.guard.ts      (ya existía)
│   └── roles.guard.ts         ⭐ NUEVO
├── decorators/
│   ├── public.decorator.ts    (ya existía)
│   ├── current-user.decorator.ts (ya existía)
│   └── roles.decorator.ts     ⭐ NUEVO
└── index.ts                   ⭐ NUEVO (barrel export)
```

---

## ✅ Resumen

| Componente                 | Propósito                                |
| -------------------------- | ---------------------------------------- |
| `@UseGuards(JwtAuthGuard)` | Verificar que esté autenticado           |
| `@UseGuards(RolesGuard)`   | Verificar que tenga el rol requerido     |
| `@Roles('admin')`          | Definir qué roles pueden acceder         |
| `@CurrentUser()`           | Obtener datos del usuario en el endpoint |

**Siempre usar `JwtAuthGuard` antes de `RolesGuard`**

---

## 🚀 Ejemplo Completo de Controlador

```typescript
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard, Roles, CurrentUser } from '../auth';

@Controller('api/v1/admin')
@UseGuards(JwtAuthGuard, RolesGuard) // Proteger todo el controlador
@Roles('admin', 'superadmin') // Solo admin o superadmin
export class AdminController {
  // Hereda los guards del controlador
  @Get('dashboard')
  async getDashboard(@CurrentUser() user) {
    return {
      message: `Dashboard de ${user.rol_activo}`,
      user: {
        id: user.id,
        nombre: user.nombre,
        rol_activo: user.rol_activo,
      },
    };
  }

  // Este endpoint requiere SOLO superadmin (sobreescribe)
  @Post('critical-action')
  @Roles('superadmin') // Más restrictivo que el del controlador
  async criticalAction() {
    return { message: 'Acción crítica ejecutada' };
  }
}
```

---

**Sistema de roles listo para usar en producción** 🔐✅
