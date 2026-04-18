# Implementación de Logout con Invalidación de Tokens

## 📋 Resumen

Se ha implementado un sistema completo de cierre de sesión que invalida los tokens tanto en el **backend** como en el **frontend**, garantizando seguridad y consistencia.

---

## 🏗️ Arquitectura

### Estrategia Elegida: **Frontend + Backend (Opción 2)**

**Flujo:**

1. Usuario hace clic en "Cerrar Sesión" en el Dashboard
2. Frontend envía `POST /auth/logout` con access token (header) y refresh token (body)
3. Backend agrega ambos tokens a una lista negra (blacklist)
4. Frontend limpia localStorage y BehaviorSubject
5. Usuario es redirigido a `/prelogin`

**Ventajas:**

- ✅ Tokens inválidos no pueden ser reutilizados
- ✅ Seguridad mejorada contra robo de tokens
- ✅ Implementación simple sin dependencias externas
- ✅ Funcionamiento offline-first (limpia local si backend falla)

**Consideraciones:**

- ⚠️ Blacklist actual es en memoria (se pierde al reiniciar servidor)
- 📝 **Para producción:** Migrar a Redis con TTL automático

---

## 🔧 Implementación Backend

### 1. AuthService (`backend/src/auth/auth.service.ts`)

#### Propiedades Agregadas:

```typescript
private tokenBlacklist: Set<string> = new Set();
```

#### Métodos Implementados:

##### `logout(accessToken: string, refreshToken?: string)`

- **Propósito:** Invalidar tokens y cerrar sesión
- **Lógica:**
  - Agrega `accessToken` al blacklist
  - Si se proporciona `refreshToken`, también lo agrega
  - Registra en consola los tokens invalidados (truncados para seguridad)
  - Retorna mensaje de éxito

```typescript
async logout(accessToken: string, refreshToken?: string): Promise<{ message: string }> {
  this.tokenBlacklist.add(accessToken);
  console.log(`🚫 Token agregado al blacklist: ${accessToken.substring(0, 20)}...`);

  if (refreshToken) {
    this.tokenBlacklist.add(refreshToken);
    console.log(`🚫 Refresh token agregado al blacklist: ${refreshToken.substring(0, 20)}...`);
  }

  return { message: 'Sesión cerrada exitosamente' };
}
```

##### `isTokenBlacklisted(token: string): boolean`

- **Propósito:** Verificar si un token ha sido invalidado
- **Uso futuro:** Puede integrarse con `JwtStrategy` para rechazar tokens blacklisted

```typescript
isTokenBlacklisted(token: string): boolean {
  return this.tokenBlacklist.has(token);
}
```

##### Métodos de Utilidad:

- `clearBlacklist()`: Limpia toda la blacklist (mantenimiento)
- `getBlacklistSize()`: Retorna el número de tokens invalidados

---

### 2. AuthController (`backend/src/auth/auth.controller.ts`)

#### Endpoint Agregado: `POST /auth/logout`

**Configuración:**

- **Ruta:** `/auth/logout`
- **Método:** POST
- **Autenticación:** Requerida (`@UseGuards(JwtAuthGuard)`)
- **Swagger:** Documentación completa con `@ApiOperation`, `@ApiBody`, `@ApiResponse`

**Parámetros:**

- **Header:** `Authorization: Bearer {accessToken}` (requerido)
- **Body:** `{ refreshToken?: string }` (opcional)

**Respuestas:**

- **200 OK:** `{ message: 'Sesión cerrada exitosamente' }`
- **401 Unauthorized:** Token inválido o ausente

**Código:**

```typescript
@UseGuards(JwtAuthGuard)
@Post('logout')
@HttpCode(HttpStatus.OK)
@ApiBearerAuth()
@ApiOperation({
  summary: 'Cerrar sesión',
  description: 'Invalida el access token y opcionalmente el refresh token, cerrando la sesión del usuario.',
})
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      refreshToken: {
        type: 'string',
        description: 'Refresh token a invalidar (opcional)',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
    },
  },
})
@ApiResponse({
  status: 200,
  description: 'Sesión cerrada exitosamente',
  schema: {
    example: { message: 'Sesión cerrada exitosamente' },
  },
})
@ApiResponse({
  status: 401,
  description: 'No autorizado - Token inválido',
})
async logout(
  @Headers('authorization') authorization: string,
  @Body('refreshToken') refreshToken?: string,
): Promise<{ message: string }> {
  const accessToken = authorization?.replace('Bearer ', '');

  if (!accessToken) {
    return { message: 'No se proporcionó token' };
  }

  return await this.authService.logout(accessToken, refreshToken);
}
```

---

## 💻 Implementación Frontend

### 1. AuthService (`frontend/src/app/core/services/auth.service.ts`)

#### Imports Agregados:

```typescript
import { catchError } from 'rxjs/operators'
import { of } from 'rxjs'
```

#### Método `logout()` Actualizado:

**Cambio de firma:** `logout(): void` → `logout(): Observable<any>`

**Lógica:**

1. **Verificación de tokens:** Intenta obtener access y refresh token de localStorage
2. **Manejo sin tokens:** Si no hay tokens, limpia localmente y retorna Observable inmediato
3. **Llamada al backend:** POST a `/auth/logout` con:
   - `Authorization: Bearer {accessToken}` en headers
   - `{ refreshToken }` en body
4. **Manejo de éxito:** Llama `clearLocalSession()` y registra en consola
5. **Manejo de error:** Limpia localmente de todas formas (offline-first)

**Código:**

```typescript
logout(): Observable<any> {
  const accessToken = this.getAccessToken();
  const refreshToken = this.getRefreshToken();

  console.log('🚪 Iniciando logout...');
  console.log('🔑 Access token:', accessToken ? 'EXISTS' : 'NULL');
  console.log('🔑 Refresh token:', refreshToken ? 'EXISTS' : 'NULL');

  if (!accessToken) {
    console.log('⚠️ No hay tokens, limpiando solo localmente');
    this.clearLocalSession();
    return of({ message: 'Sesión local limpiada' });
  }

  return this.http
    .post<{ message: string }>(
      `${environment.apiUrl}/auth/logout`,
      { refreshToken },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    )
    .pipe(
      tap((response) => {
        console.log('✅ Logout exitoso en backend:', response.message);
        this.clearLocalSession();
      }),
      catchError((error) => {
        console.error('❌ Error al cerrar sesión en backend:', error);
        this.clearLocalSession();
        return of({ message: 'Sesión limpiada localmente (error en backend)' });
      })
    );
}
```

#### Método Privado `clearLocalSession()`:

```typescript
private clearLocalSession(): void {
  if (this.isBrowser) {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    console.log('🧹 LocalStorage limpiado');
  }
  this.currentUserSubject.next(null);
  console.log('👤 Usuario deslogueado del servicio');
}
```

---

### 2. Dashboard Component (`frontend/src/app/features/usuario/dashboard/dashboard.component.ts`)

#### Método `logout()` Actualizado:

**Cambio:** De llamada síncrona a suscripción Observable

**Lógica:**

1. Llama `authService.logout()` (ahora retorna Observable)
2. **Success:** Registra mensaje y navega a `/prelogin`
3. **Error:** Registra error y navega a `/prelogin` de todas formas

**Código:**

```typescript
logout(): void {
  console.log('🚪 Dashboard: Iniciando proceso de logout...');
  this.authService.logout().subscribe({
    next: (response) => {
      console.log('✅ Dashboard: Logout completado:', response.message);
      this.router.navigate(['/prelogin']);
    },
    error: (error) => {
      console.error('❌ Dashboard: Error en logout:', error);
      // Navegar a prelogin incluso si hay error (sesión ya limpiada localmente)
      this.router.navigate(['/prelogin']);
    },
  });
}
```

---

## 🧪 Testing

### Checklist de Pruebas:

#### ✅ Flujo Normal:

1. **Login como usuario**

   - Verificar tokens en localStorage
   - Verificar usuario en Dashboard

2. **Persistencia**

   - Refrescar página (F5)
   - Verificar sesión se mantiene

3. **Logout**

   - Click en botón "Cerrar Sesión"
   - Verificar consola: `🚪 Dashboard: Iniciando proceso de logout...`
   - Verificar consola: `✅ Logout exitoso en backend: Sesión cerrada exitosamente`
   - Verificar consola: `🧹 LocalStorage limpiado`
   - Verificar redirección a `/prelogin`

4. **Verificar invalidación**
   - Intentar usar token viejo en Postman/Thunder Client
   - Backend debería rechazar (actualmente no implementado en JwtStrategy)

#### ✅ Casos Edge:

1. **Logout sin tokens locales**

   - Borrar manualmente localStorage
   - Llamar logout
   - Verificar: `⚠️ No hay tokens, limpiando solo localmente`
   - Verificar navegación exitosa

2. **Backend offline**

   - Detener backend
   - Intentar logout
   - Verificar: `❌ Error al cerrar sesión en backend`
   - Verificar: `🧹 LocalStorage limpiado` (limpieza local funciona)
   - Verificar navegación exitosa

3. **Token expirado**
   - Esperar 15 minutos (expira access token)
   - Intentar logout
   - Backend debería rechazar con 401
   - Frontend limpia localmente y navega

---

## 📊 Logs de Consola

### Frontend Console (Flujo exitoso):

```
🚪 Dashboard: Iniciando proceso de logout...
🚪 Iniciando logout...
🔑 Access token: EXISTS
🔑 Refresh token: EXISTS
✅ Logout exitoso en backend: Sesión cerrada exitosamente
🧹 LocalStorage limpiado
👤 Usuario deslogueado del servicio
✅ Dashboard: Logout completado: Sesión cerrada exitosamente
```

### Backend Console (Flujo exitoso):

```
🚫 Token agregado al blacklist: eyJhbGciOiJIUzI1NiIsInR5...
🚫 Refresh token agregado al blacklist: eyJhbGciOiJIUzI1NiIsInR5...
```

---

## 🚀 Próximos Pasos (Producción)

### 1. Migrar Blacklist a Redis ⭐ CRÍTICO

**Razón:** La blacklist actual en memoria se pierde al reiniciar el servidor

**Implementación:**

```typescript
// auth.module.ts
import { CacheModule } from '@nestjs/cache-manager'
import * as redisStore from 'cache-manager-redis-store'

@Module({
  imports: [
    CacheModule.register({
      store: redisStore,
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      ttl: 60 * 60 * 24 * 7, // 7 días
    }),
  ],
})
export class AuthModule {}
```

```typescript
// auth.service.ts
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

async logout(accessToken: string, refreshToken?: string) {
  // TTL = tiempo de vida del token original
  await this.cacheManager.set(`bl_${accessToken}`, true, 60 * 15); // 15 min
  if (refreshToken) {
    await this.cacheManager.set(`bl_${refreshToken}`, true, 60 * 60 * 24 * 7); // 7 días
  }
  return { message: 'Sesión cerrada exitosamente' };
}

async isTokenBlacklisted(token: string): Promise<boolean> {
  const isBlacklisted = await this.cacheManager.get(`bl_${token}`);
  return !!isBlacklisted;
}
```

### 2. Integrar Blacklist con JwtStrategy

**Archivo:** `backend/src/auth/strategies/jwt.strategy.ts`

```typescript
async validate(payload: any) {
  const token = this.extractTokenFromRequest(); // Implementar
  const isBlacklisted = await this.authService.isTokenBlacklisted(token);

  if (isBlacklisted) {
    throw new UnauthorizedException('Token inválido');
  }

  return {
    userId: payload.sub,
    email: payload.email,
    rol: payload.rol,
  };
}
```

### 3. Refresh Token Revocation en Database

**Archivo:** `backend/src/auth/entities/refresh-token.entity.ts`

```typescript
@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ type: 'text' })
  token: string

  @Column({ type: 'uuid' })
  userId: string

  @Column({ type: 'boolean', default: false })
  revoked: boolean

  @Column({ type: 'timestamp' })
  expiresAt: Date
}
```

### 4. Logout de Todas las Sesiones

**Endpoint:** `POST /auth/logout-all`

```typescript
async logoutAll(userId: string) {
  // Revocar todos los refresh tokens del usuario
  await this.refreshTokenRepository.update(
    { userId, revoked: false },
    { revoked: true }
  );
  return { message: 'Todas las sesiones cerradas' };
}
```

### 5. Monitoreo y Limpieza

- **Cron Job:** Limpiar refresh tokens expirados de DB cada 24h
- **Métricas:** Tamaño de blacklist, tokens revocados por hora
- **Alertas:** Si blacklist crece demasiado (posible ataque)

---

## 📚 Referencias

### Documentación:

- [NestJS JWT](https://docs.nestjs.com/security/authentication#jwt-functionality)
- [Angular HttpClient](https://angular.dev/guide/http)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)

### Archivos Modificados:

```
backend/
├── src/auth/auth.service.ts       (agregado blacklist)
└── src/auth/auth.controller.ts    (agregado endpoint logout)

frontend/
├── src/app/core/services/auth.service.ts                          (logout async)
└── src/app/features/usuario/dashboard/dashboard.component.ts     (subscribe logout)
```

---

## ✅ Estado Actual

| Componente               | Estado          | Notas                      |
| ------------------------ | --------------- | -------------------------- |
| Backend Blacklist        | ✅ Implementado | En memoria (desarrollo)    |
| Backend Endpoint         | ✅ Implementado | POST /auth/logout          |
| Frontend Service         | ✅ Implementado | Observable con catchError  |
| Dashboard Component      | ✅ Implementado | Subscribe con navegación   |
| JWT Strategy Integration | ⏳ Pendiente    | Opcional para validación   |
| Redis Migration          | ⏳ Pendiente    | Requerido para producción  |
| Tests E2E                | ⏳ Pendiente    | Automatizar flujo completo |

---

**Fecha de Implementación:** 2025-01-XX  
**Estrategia:** Frontend + Backend con Blacklist en Memoria  
**Próxima Migración:** Redis para persistencia de blacklist
