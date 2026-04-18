# 🔐 Implementación de Autenticación JWT

## Descripción General

Se ha implementado un sistema completo de autenticación basado en **JSON Web Tokens (JWT)** utilizando NestJS, Passport y la librería `@nestjs/jwt`.

---

## 📦 Dependencias Instaladas

```bash
pnpm add @nestjs/jwt @nestjs/passport passport passport-jwt
pnpm add -D @types/passport-jwt
```

---

## 🏗️ Arquitectura

### Estructura de Archivos

```
src/
├── auth/
│   ├── auth.controller.ts       # Endpoints de autenticación
│   ├── auth.service.ts          # Lógica de negocio JWT
│   ├── auth.module.ts           # Módulo de autenticación
│   ├── decorators/
│   │   ├── public.decorator.ts  # Decorator para rutas públicas
│   │   └── current-user.decorator.ts  # Decorator para obtener usuario
│   ├── guards/
│   │   └── jwt-auth.guard.ts    # Guard para proteger rutas
│   └── strategies/
│       └── jwt.strategy.ts      # Estrategia de validación JWT
├── config/
│   └── jwt.config.ts            # Configuración JWT
└── users/
    └── ...                      # Módulo existente reutilizado
```

---

## 🔑 Configuración

### Variables de Entorno (`.env`)

```bash
# JWT Configuration
JWT_SECRET=tu-clave-secreta-muy-segura-cambiala-en-produccion-2025
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
```

**Importante**: Cambia `JWT_SECRET` en producción por una clave segura generada aleatoriamente.

### Generar Secret Seguro

```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# OpenSSL
openssl rand -base64 64
```

---

## 📡 Endpoints Disponibles

### 1. POST `/api/v1/auth/login`

**Descripción**: Inicia sesión y retorna access token + refresh token.

**Request**:

```json
{
  "email": "usuario@example.com",
  "password": "MiPassword123!"
}
```

**Response (200 OK)**:

```json
{
  "message": "Login exitoso",
  "user": {
    "id": "1",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "roles": ["usuario"]
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "15m"
}
```

**Características**:

- ✅ Valida credenciales (email + password)
- ✅ Verifica email verificado
- ✅ Verifica usuario activo
- ✅ Genera access token (15 minutos)
- ✅ Genera refresh token (7 días)
- ✅ Rate limiting: 5 intentos/min
- ✅ Ruta pública (no requiere autenticación)

---

### 2. POST `/api/v1/auth/refresh`

**Descripción**: Renueva el access token usando el refresh token.

**Request**:

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK)**:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "15m"
}
```

**Características**:

- ✅ Valida refresh token
- ✅ Verifica usuario sigue activo
- ✅ Genera nuevo access token
- ✅ Rate limiting: 10 intentos/min
- ✅ Ruta pública

---

### 3. GET `/api/v1/auth/profile`

**Descripción**: Obtiene el perfil del usuario autenticado.

**Headers**:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK)**:

```json
{
  "id": "1",
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "telefono": "+51999999999",
  "emailVerificado": true,
  "activo": true,
  "roles": ["usuario"]
}
```

**Características**:

- 🔒 Ruta protegida (requiere JWT)
- ✅ Valida token automáticamente
- ✅ Retorna usuario del contexto
- ❌ Sin contraseña en respuesta

---

## 🛡️ Seguridad

### JWT Payload

```typescript
{
  sub: "1",              // User ID
  email: "user@example.com",
  roles: ["usuario"],
  iat: 1699564800,       // Issued At (timestamp)
  exp: 1699565700        // Expiration (timestamp)
}
```

### Validaciones Automáticas

1. **Token Signature**: Verifica que el token no ha sido modificado
2. **Token Expiration**: Rechaza tokens expirados
3. **User Active**: Verifica que el usuario sigue activo
4. **Email Verified**: Verifica que el email está verificado
5. **User Exists**: Verifica que el usuario existe en BD

### Protección de Rutas

#### Opción 1: Guard Global (Recomendado)

En `app.module.ts`:

```typescript
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

providers: [
  {
    provide: APP_GUARD,
    useClass: JwtAuthGuard,
  },
];
```

Luego marca rutas públicas:

```typescript
@Public()  // Decorator
@Post('login')
async login() { ... }
```

#### Opción 2: Guard por Ruta

```typescript
@UseGuards(JwtAuthGuard)
@Get('profile')
async getProfile() { ... }
```

---

## 🎯 Uso en Frontend

### Almacenamiento de Tokens

```typescript
// Guardar tokens después del login
localStorage.setItem('accessToken', response.accessToken);
localStorage.setItem('refreshToken', response.refreshToken);

// O mejor, usar httpOnly cookies (más seguro)
```

### Interceptor de Axios

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
});

// Agregar token a todas las requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Renovar token automáticamente si expira
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(
          'http://localhost:3000/api/v1/auth/refresh',
          { refreshToken },
        );

        localStorage.setItem('accessToken', data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        // Refresh token expiró, redirigir al login
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
```

### Ejemplo de Uso

```typescript
import api from './api';

// Login
const login = async (email: string, password: string) => {
  const { data } = await api.post('/auth/login', { email, password });
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  return data.user;
};

// Obtener perfil
const getProfile = async () => {
  const { data } = await api.get('/auth/profile');
  return data;
};

// Logout
const logout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  window.location.href = '/login';
};
```

---

## 🧪 Testing

### Swagger UI

1. Accede a: `http://localhost:3000/api/docs`
2. Haz login en `/auth/login`
3. Copia el `accessToken`
4. Click en el botón **Authorize** (🔒) arriba a la derecha
5. Pega el token: `Bearer tu-token-aqui`
6. Prueba el endpoint `/auth/profile`

### Script Automatizado

```bash
cd backend
./scripts/test-jwt-auth.sh
```

El script prueba:

- ✅ Login y obtención de tokens
- ✅ Acceso con token válido
- ❌ Acceso sin token (debe fallar)
- ✅ Renovación de token
- ❌ Token inválido (debe fallar)

### Postman Collection

Importa y usa:

1. `POST /auth/login` → Guarda `accessToken` en variable
2. `GET /auth/profile` → Usa `{{accessToken}}` en header
3. `POST /auth/refresh` → Renueva token

---

## 🚀 Decorators Personalizados

### @Public()

Marca rutas como públicas (no requieren JWT):

```typescript
@Public()
@Post('login')
async login() { ... }
```

### @CurrentUser()

Obtiene el usuario del request:

```typescript
@Get('profile')
async getProfile(@CurrentUser() user: User) {
  return user;
}

// O un campo específico
@Get('email')
async getEmail(@CurrentUser('email') email: string) {
  return { email };
}
```

---

## 📊 Flujo Completo

```
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │
       │ 1. POST /auth/login { email, password }
       ▼
┌─────────────────┐
│  AuthController │
└────────┬────────┘
         │
         │ 2. Valida credenciales
         ▼
┌─────────────────┐
│   AuthService   │
└────────┬────────┘
         │
         │ 3. Genera tokens JWT
         ▼
┌─────────────────┐
│  JwtService     │
└────────┬────────┘
         │
         │ 4. Retorna tokens
         ▼
┌─────────────────┐
│   Cliente       │ Guarda accessToken + refreshToken
└────────┬────────┘
         │
         │ 5. GET /auth/profile
         │    Authorization: Bearer <accessToken>
         ▼
┌─────────────────┐
│  JwtAuthGuard   │ Intercepta request
└────────┬────────┘
         │
         │ 6. Extrae y valida token
         ▼
┌─────────────────┐
│  JwtStrategy    │ Decodifica payload
└────────┬────────┘
         │
         │ 7. Busca usuario en BD
         ▼
┌─────────────────┐
│  UsersService   │
└────────┬────────┘
         │
         │ 8. Valida usuario activo/verificado
         ▼
┌─────────────────┐
│  AuthController │ req.user disponible
└────────┬────────┘
         │
         │ 9. Retorna perfil
         ▼
┌─────────────────┐
│   Cliente       │
└─────────────────┘
```

---

## 🔄 Flujo de Refresh Token

```
Access Token expira (15 min)
         │
         ▼
POST /auth/refresh { refreshToken }
         │
         ▼
Valida refresh token (7 días)
         │
    ┌────┴────┐
    │ Válido? │
    └────┬────┘
         │
    ┌────┴─────┐
    │    Sí    │
    └────┬─────┘
         │
Usuario sigue activo?
         │
    ┌────┴────┐
    │   Sí    │
    └────┬────┘
         │
Genera nuevo access token
         │
         ▼
Retorna { accessToken, expiresIn }
         │
         ▼
Cliente actualiza token almacenado
```

---

## ⚠️ Consideraciones de Seguridad

### Producción

1. **HTTPS Obligatorio**: Nunca envíes tokens por HTTP sin cifrar
2. **Secret Seguro**: Usa una clave de 64+ caracteres aleatoria
3. **Tokens en httpOnly Cookies**: Más seguro que localStorage
4. **Refresh Token Rotation**: Rotar refresh tokens después de cada uso
5. **Blacklist de Tokens**: Implementar lista negra para logout
6. **CORS Restrictivo**: Solo dominios autorizados

### Variables de Entorno

```bash
# Desarrollo
JWT_SECRET=dev-secret-key-only-for-local
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Producción
JWT_SECRET=<64-char-random-string>
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
```

---

## 🎓 Próximas Mejoras

1. **Refresh Token Rotation**: Rotar tokens automáticamente
2. **Token Blacklist**: Lista negra para logout instantáneo
3. **Multi-dispositivo**: Gestión de múltiples sesiones
4. **2FA**: Autenticación de dos factores
5. **OAuth 2.0**: Login con Google, GitHub, etc.
6. **Rate Limiting por Usuario**: Límites individuales
7. **Audit Log**: Registro detallado de accesos
8. **Token Revocation**: Endpoint para revocar tokens

---

## 📚 Referencias

- [NestJS JWT](https://docs.nestjs.com/security/authentication#jwt-token)
- [Passport JWT](http://www.passportjs.org/packages/passport-jwt/)
- [JWT.io](https://jwt.io/) - Decodificar y verificar tokens
- [OWASP JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)

---

**Última actualización**: 9 de noviembre de 2025  
**Versión**: 1.0.0
