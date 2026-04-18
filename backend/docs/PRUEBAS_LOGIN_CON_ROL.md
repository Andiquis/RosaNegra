# 🧪 Pruebas del Sistema de Login con Validación de Roles

## 📝 Descripción

Sistema de autenticación que valida que el usuario tenga el rol específico con el que intenta iniciar sesión.

---

## 🔑 Cambios Implementados

### 1. **LoginUserDto** - Nuevo campo `tipo_usuario`

```typescript
{
  email: string;
  password: string;
  tipo_usuario: string; // ⭐ NUEVO: Rol con el que desea iniciar sesión
}
```

### 2. **JwtPayload** - Nuevo campo `rol_activo`

```typescript
{
  sub: string;
  email: string;
  roles: string[];      // Todos los roles del usuario
  rol_activo: string;   // ⭐ NUEVO: El rol activo en esta sesión
}
```

### 3. **Validación en AuthService**

- ✅ Normaliza el `tipo_usuario` a lowercase
- ✅ Verifica que exista en la lista de roles del usuario
- ✅ Si NO tiene el rol → Error 400
- ✅ Si tiene el rol → Genera JWT con `rol_activo`

---

## 🧪 Casos de Prueba

### ✅ Caso 1: Usuario con un solo rol

**Usuario en BD:**

```json
{
  "id": "1",
  "email": "usuario@test.com",
  "roles": ["usuario"]
}
```

**Request válido:**

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@test.com",
    "password": "Password123!",
    "tipo_usuario": "usuario"
  }'
```

**Response esperado (200):**

```json
{
  "message": "Login exitoso",
  "user": {
    "id": "1",
    "nombre": "Usuario Test",
    "email": "usuario@test.com",
    "rol_activo": "usuario"
  },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": "15m"
}
```

**Nota:** El response **NO incluye** el array de `roles`. Para obtener todos los roles disponibles del usuario, consultar el endpoint `GET /api/v1/auth/profile`.

**Request inválido:**

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@test.com",
    "password": "Password123!",
    "tipo_usuario": "admin"
  }'
```

**Response esperado (400):**

```json
{
  "statusCode": 400,
  "message": "El usuario no tiene permisos para iniciar sesión como 'admin'",
  "error": "Bad Request"
}
```

---

### ✅ Caso 2: Usuario con múltiples roles

**Usuario en BD:**

```json
{
  "id": "2",
  "email": "multirol@test.com",
  "roles": ["usuario", "admin", "superadmin"]
}
```

**Puede iniciar sesión como cualquiera de sus roles:**

#### Como usuario:

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "multirol@test.com",
    "password": "Password123!",
    "tipo_usuario": "usuario"
  }'
```

**JWT generado contendrá:**

```json
{
  "sub": "2",
  "email": "multirol@test.com",
  "roles": ["usuario", "admin", "superadmin"], // En el JWT se mantienen todos
  "rol_activo": "usuario"
}
```

**⚠️ Importante:** El JWT internamente contiene todos los `roles` (para validaciones), pero el **response de login solo retorna `rol_activo`**.

#### Como admin:

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "multirol@test.com",
    "password": "Password123!",
    "tipo_usuario": "admin"
  }'
```

**JWT generado contendrá:**

```json
{
  "sub": "2",
  "email": "multirol@test.com",
  "roles": ["usuario", "admin", "superadmin"],
  "rol_activo": "admin"
}
```

#### Como superadmin:

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "multirol@test.com",
    "password": "Password123!",
    "tipo_usuario": "superadmin"
  }'
```

**JWT generado contendrá:**

```json
{
  "sub": "2",
  "email": "multirol@test.com",
  "roles": ["usuario", "admin", "superadmin"],
  "rol_activo": "superadmin"
}
```

---

### ✅ Caso 3: Normalización case-insensitive

**El sistema normaliza a lowercase, por lo que estos son equivalentes:**

```json
{ "tipo_usuario": "ADMIN" }     // ✅ Se acepta
{ "tipo_usuario": "Admin" }     // ✅ Se acepta
{ "tipo_usuario": "admin" }     // ✅ Se acepta
{ "tipo_usuario": "  admin  " } // ✅ Se acepta (trim)
```

Todos se normalizan a: `"admin"`

---

### ❌ Caso 4: Rol no asignado al usuario

**Usuario en BD:**

```json
{
  "id": "3",
  "email": "limitado@test.com",
  "roles": ["usuario"]
}
```

**Request:**

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "limitado@test.com",
    "password": "Password123!",
    "tipo_usuario": "superadmin"
  }'
```

**Response (400):**

```json
{
  "statusCode": 400,
  "message": "El usuario no tiene permisos para iniciar sesión como 'superadmin'",
  "error": "Bad Request"
}
```

**Log del servidor:**

```
[AuthService] WARN - Intento de login fallido: limitado@test.com intentó iniciar sesión como 'superadmin' pero no tiene ese rol. Roles disponibles: [usuario]
```

---

### ✅ Caso 5: Refresh Token mantiene el rol_activo

**Escenario:**

1. Usuario inicia sesión como `admin`
2. Su JWT expira
3. Usa refresh token para renovar

**Request refresh:**

```bash
curl -X POST http://localhost:3000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "eyJhbGc..."
  }'
```

**Response (200):**

```json
{
  "accessToken": "nuevo_token_jwt...",
  "expiresIn": "15m"
}
```

**El nuevo JWT mantiene el `rol_activo` original:** `"admin"`

---

### ❌ Caso 6: Refresh Token cuando ya no tiene el rol

**Escenario:**

1. Usuario inicia sesión como `admin` → Obtiene tokens
2. Un superadmin le remueve el rol `admin`
3. Usuario intenta renovar con refresh token

**Response (401):**

```json
{
  "statusCode": 401,
  "message": "El usuario ya no tiene el rol activo del token. Por favor, inicia sesión nuevamente.",
  "error": "Unauthorized"
}
```

---

## 🔐 Validaciones Implementadas

### En el Login:

1. ✅ Credenciales válidas (email + password)
2. ✅ Usuario no bloqueado
3. ✅ Email verificado
4. ✅ Usuario activo
5. ⭐ **Usuario tiene el rol solicitado**

### En el Refresh:

1. ✅ Token válido y no expirado
2. ✅ Usuario sigue activo
3. ✅ Email sigue verificado
4. ⭐ **Usuario aún tiene el rol_activo del token**

---

## 🎯 Ventajas del Sistema

### ✅ Escalable

- No hay condicionales hardcodeados
- Agregar nuevos roles: Solo insertar en tabla `t_roles`
- No requiere cambios de código

### ✅ Seguro

- Validación dinámica contra la base de datos
- Logs de intentos de acceso con rol no autorizado
- Refresh token valida que el rol siga asignado

### ✅ Minimalista

- Response de login solo incluye datos esenciales
- No expone la lista completa de roles en login
- Para obtener roles completos: usar endpoint dedicado `/auth/profile`

### ✅ Flexible

- Usuario con múltiples roles puede elegir con cuál trabajar
- JWT contiene todos los roles para validaciones internas
- Response solo expone el rol activo de la sesión

### ✅ Auditable

- Logs indican con qué rol inició sesión
- JWT contiene el rol_activo para rastreo
- Fácil detectar intentos de escalada de privilegios

---

## 📋 Separación de Responsabilidades

### `POST /api/v1/auth/login` - Autenticación

**Retorna:**

- ✅ Datos básicos del usuario (id, nombre, email)
- ✅ `rol_activo` - El rol de esta sesión
- ✅ Tokens JWT
- ❌ NO retorna lista completa de roles

### `GET /api/v1/auth/profile` - Información Completa

**Retorna:**

- ✅ Todos los datos del usuario
- ✅ Lista completa de roles disponibles
- ✅ Información adicional del perfil

**Razón:** Separar autenticación (login) de consulta de datos (profile)

---

## 📋 Ejemplo de Flujo Completo

### Frontend - Pantalla de Login con Selector de Roles

```typescript
// 1. Usuario ingresa credenciales
const email = 'admin@test.com';
const password = 'Password123!';

// 2. Frontend consulta roles disponibles (opcional, o los obtiene post-login fallido)
// O simplemente muestra un selector con: usuario, admin, superadmin

// 3. Usuario selecciona rol
const tipoUsuario = 'admin';

// 4. Frontend envía al backend
const response = await fetch('/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password, tipo_usuario: tipoUsuario }),
});

// 5a. Si tiene el rol → Login exitoso
if (response.ok) {
  const data = await response.json();
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('rol_activo', data.user.rol_activo);
  // Redirigir según rol_activo
}

// 5b. Si NO tiene el rol → Mostrar error
else if (response.status === 400) {
  alert('No tienes permisos para ese rol');
}
```

---

## 🔍 Verificación del JWT

Puedes decodificar el JWT en [jwt.io](https://jwt.io) para ver:

```json
{
  "sub": "123",
  "email": "user@test.com",
  "roles": ["usuario", "admin"],
  "rol_activo": "admin",
  "iat": 1700000000,
  "exp": 1700000900
}
```

---

## 🚀 Endpoints Actualizados

### POST `/api/v1/auth/login`

**Body:**

```json
{
  "email": "string",
  "password": "string",
  "tipo_usuario": "string"
}
```

**Swagger tiene ejemplos para:**

- Login como usuario
- Login como admin
- Login como superadmin

---

## ✅ Checklist de Implementación

- [x] Modificar `LoginUserDto` - Agregar `tipo_usuario`
- [x] Actualizar `JwtPayload` - Agregar `rol_activo`
- [x] Modificar `AuthService.login()` - Validar rol
- [x] Actualizar `AuthController.login()` - Pasar `tipo_usuario`
- [x] Modificar `LoginResponseDto` - Incluir `rol_activo`
- [x] Actualizar `refreshAccessToken()` - Validar rol aún existe
- [x] Actualizar documentación Swagger
- [x] Sin condicionales hardcodeados
- [x] Validación dinámica contra BD
- [x] Logs de auditoría
- [x] Normalización case-insensitive

---

## 🧪 Para Probar Manualmente

1. **Crear usuarios con diferentes roles en la BD:**

```sql
-- Usuario solo con rol "usuario"
INSERT INTO t_usuario_roles (id_usuario, id_rol) VALUES (1, 1);

-- Usuario con roles "usuario" y "admin"
INSERT INTO t_usuario_roles (id_usuario, id_rol) VALUES (2, 1), (2, 2);

-- Usuario con todos los roles
INSERT INTO t_usuario_roles (id_usuario, id_rol) VALUES (3, 1), (3, 2), (3, 3);
```

2. **Probar login con rol válido:** ✅ Debe funcionar
3. **Probar login con rol inválido:** ❌ Debe dar error 400
4. **Verificar JWT en jwt.io:** Debe contener `rol_activo`
5. **Probar refresh token:** Debe mantener el `rol_activo`
6. **Remover rol y probar refresh:** Debe dar error 401
