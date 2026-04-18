# Sistema de Aprobación de Administradores con Validación de Sesión

## Descripción General

Sistema completo que permite a los superadministradores aprobar o rechazar solicitudes de administradores. El sistema verifica automáticamente si el superadmin tiene sesión activa antes de procesar la aprobación.

## Flujo Completo

### 1. Registro de Administrador

1. El usuario completa el formulario en `/register/admin`
2. El backend crea un usuario inactivo y envía código de verificación
3. El usuario verifica su email con el código de 6 dígitos
4. El backend envía emails a TODOS los superadmins con links de aprobación

### 2. Email a Superadmins

Los superadmins reciben un email con:

- Información del solicitante (nombre, email, teléfono, mensaje)
- Botón "✅ Aprobar Solicitud"
- Botón "❌ Rechazar Solicitud"

**IMPORTANTE:** Los links del email apuntan a endpoints del BACKEND:

- `http://localhost:3000/admin/approve-link/{token}`
- `http://localhost:3000/admin/reject-link/{token}`

### 3. Validación de Sesión (Backend)

Cuando el superadmin hace clic en un link del email:

#### Endpoint Público: `GET /admin/approve-link/:token`

**Sin Sesión Activa:**

```
Redirige a: http://localhost:3001/login/superadmin?action=approve&token={token}
```

**Con Sesión Activa:**

```
Redirige a: http://localhost:3001/superadmin/approve-request/{token}
```

El backend verifica la presencia de:

- Cookie `auth_token`
- Header `Authorization: Bearer {token}`

### 4. Login con Acción Pendiente

Si el superadmin no tiene sesión, el componente `LoginComponent`:

1. Detecta los query params: `?action=approve&token=xxx`
2. Guarda la acción pendiente en `pendingAction`
3. Después del login exitoso, redirige automáticamente a:
   ```
   /superadmin/approve-request/{token}
   ```

### 5. Página de Aprobación

Componente: `ApproveAdminRequestComponent` (`/superadmin/approve-request/:token`)

**Protegido por:**

- `AuthGuard` (requiere estar autenticado)
- Backend valida rol `superadmin` en los endpoints

**Funcionalidades:**

- Carga información de la solicitud via `GET /admin/request/:token`
- Muestra detalles del solicitante
- Permite aprobar: `POST /admin/approve` ✅
- Permite rechazar con motivo: `POST /admin/reject` ❌

## Estructura del Backend

### Endpoints Públicos (Sin Autenticación)

```typescript
GET /admin/approve-link/:token
GET /admin/reject-link/:token
```

- Validan que el token existe
- Verifican si hay sesión activa
- Redirigen al frontend apropiadamente

### Endpoints Protegidos (Requieren Superadmin)

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('superadmin')

GET /admin/request/:token
POST /admin/approve
POST /admin/reject
```

### DTOs

**ApproveAdminDto:**

```typescript
{
  token: string
}
```

**RejectAdminDto:**

```typescript
{
  token: string
  motivoRechazo?: string  // Opcional, máx 500 caracteres
}
```

### Response de `/admin/request/:token`

```typescript
{
  id: string
  estado: 'pendiente' | 'aprobado' | 'rechazado'
  fechaSolicitud: Date
  mensajeSolicitante: string | null
  usuario: {
    nombre: string
    email: string
    telefono: string | null
    fotoUrl: string | null
  }
}
```

## Estructura del Frontend

### Servicios (auth.service.ts)

```typescript
// Obtener información de solicitud
getAdminRequest(token: string): Observable<AdminRequestInfo>

// Aprobar solicitud
approveAdmin(token: string): Observable<ApproveAdminResponse>

// Rechazar solicitud
rejectAdmin(token: string, motivoRechazo?: string): Observable<RejectAdminResponse>
```

### Componentes

**ApproveAdminRequestComponent:**

- Ruta: `/superadmin/approve-request/:token`
- Guard: `AuthGuard` (requiere sesión)
- Estados:
  - Loading (cargando información)
  - Error (token inválido o no encontrado)
  - Info (muestra detalles de la solicitud)
  - Ya procesada (si estado !== 'pendiente')

**LoginComponent:**

- Detecta query params: `?action=approve&token=xxx`
- Guarda acción pendiente
- Redirige automáticamente después del login

## Variables de Entorno Requeridas

**Backend (.env):**

```env
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001
```

**Frontend (environment.ts):**

```typescript
export const environment = {
  apiUrl: 'http://localhost:3000',
}
```

## Flujo de Seguridad

### Verificación de Sesión en Backend

```typescript
const jwtToken = req.cookies?.['auth_token'] || req.headers.authorization?.split(' ')[1]

if (jwtToken) {
  // Redirigir a página de aprobación
  res.redirect(`${frontendUrl}/superadmin/approve-request/${token}`)
} else {
  // Redirigir a login con parámetros
  res.redirect(`${frontendUrl}/login/superadmin?action=approve&token=${token}`)
}
```

### Protección de Endpoints de Aprobación

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('superadmin')
async approve(@Body() dto: ApproveAdminDto, @Req() req: any) {
  const superadminId = req.user.id;  // Del JWT
  return this.adminService.approveRequest(dto.token, superadminId);
}
```

## Estados de Solicitud

```typescript
enum EstadoSolicitud {
  PENDIENTE = 'pendiente', // Inicial, esperando aprobación
  APROBADO = 'aprobado', // Usuario activado, puede iniciar sesión
  RECHAZADO = 'rechazado', // Usuario eliminado, notificado
}
```

## Expiración

- **Código de verificación:** 10 minutos
- **Solicitud de aprobación:** 7 días (configurable)
- Después de 7 días, la solicitud expira automáticamente

## Notificaciones por Email

### Email al Solicitante

**Al registrarse:**

- Código de verificación de 6 dígitos

**Al verificar email:**

- Confirmación de que se envió a superadmins

**Al aprobar:**

- Notificación de que puede iniciar sesión

**Al rechazar:**

- Notificación con motivo del rechazo

### Email a Superadmins

**Al verificar email del solicitante:**

- Información completa del solicitante
- Links para aprobar/rechazar
- Advertencia de expiración (7 días)

## Manejo de Errores

### Frontend

```typescript
// Solicitud no encontrada
error: 'Solicitud no encontrada o inválida'

// Solicitud ya procesada
error: 'Esta solicitud ya fue aprobado/rechazado'

// Token expirado
error: 'La solicitud ha expirado'

// Sin permisos
error: 'Sin permisos de superadmin'
```

### Backend

```typescript
// 404: Token no existe
throw new NotFoundException('Solicitud no encontrada')

// 400: Ya procesada
throw new BadRequestException('La solicitud ya fue aprobado')

// 400: Expirada
throw new BadRequestException('La solicitud ha expirado')

// 403: Sin permisos
throw new ForbiddenException('Sin permisos de superadmin')
```

## UI/UX

### Diseño del Componente de Aprobación

- **Color Scheme:** Gradiente púrpura (#667eea → #764ba2)
- **Avatar:** Circular con inicial o foto del usuario
- **Badges:** Estados con colores distintivos
  - Pendiente: Amarillo (#ffc107)
  - Aprobado: Verde (#28a745)
  - Rechazado: Rojo (#dc3545)
- **Botones:**
  - Aprobar: Verde con gradiente
  - Rechazar: Rojo con gradiente
  - Volver: Blanco con borde gris
- **Modal de Rechazo:**
  - Textarea para motivo (opcional, máx 500 chars)
  - Advertencia de que la acción es irreversible

### Responsive

- Desktop: Layout horizontal con avatar a la izquierda
- Mobile: Layout vertical con avatar centrado

## Testing

### Casos de Prueba

1. **Sin sesión activa:**

   - Clic en email → Login → Aprobación ✅

2. **Con sesión activa:**

   - Clic en email → Aprobación directa ✅

3. **Token inválido:**

   - Mostrar error apropiado ✅

4. **Solicitud ya procesada:**

   - Mostrar mensaje informativo ✅

5. **Rechazo con motivo:**

   - Validar textarea opcional ✅

6. **Permisos incorrectos:**
   - Backend retorna 403 Forbidden ✅

## Archivos Modificados/Creados

### Backend

**Creados:**

- `backend/src/admin/dto/approve-admin.dto.ts`
- `backend/src/admin/dto/reject-admin.dto.ts`

**Modificados:**

- `backend/src/admin/admin.controller.ts`
  - Agregados 5 nuevos endpoints
- `backend/src/mail/mail.service.ts`
  - Actualizada URL de links en email

### Frontend

**Creados:**

- `frontend/src/app/features/superadmin/approve-admin-request/`
  - `approve-admin-request.component.ts`
  - `approve-admin-request.component.html`
  - `approve-admin-request.component.scss`

**Modificados:**

- `frontend/src/app/core/services/auth.service.ts`
  - Agregadas interfaces y métodos
- `frontend/src/app/features/auth/login/login.component.ts`
  - Detección de acción pendiente
- `frontend/src/app/app.routes.ts`
  - Agregada ruta de aprobación

## Próximos Pasos (Opcional)

1. **Dashboard de Superadmin:**

   - Lista de solicitudes pendientes
   - Estadísticas de aprobaciones/rechazos

2. **Notificaciones en Tiempo Real:**

   - WebSocket para notificar nuevas solicitudes

3. **Historial de Acciones:**

   - Tabla de auditoría con quién aprobó/rechazó

4. **Múltiples Aprobadores:**

   - Requerir N aprobaciones de superadmins

5. **Email Templates Mejorados:**
   - Diseño más atractivo con CSS inline

## Conclusión

El sistema está completamente implementado y listo para usar. Los superadmins pueden aprobar/rechazar solicitudes de manera segura, con validación automática de sesión y manejo de errores robusto.
