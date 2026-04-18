# Sistema de Aprobación de Administradores - fr_root

## 📋 Resumen

Sistema implementado para gestionar la aprobación de solicitudes de administradores desde el portal de superadministrador `fr_root`.

## 🏗️ Arquitectura

### Backend (`RosaNegra/backend`)

#### Variables de Entorno (`.env`)

```properties
FRONTEND_URL=http://localhost:4200      # Portal principal (frontend)
FR_ROOT_URL=http://localhost:4201       # Portal de superadmin (fr_root)
```

#### Controlador: `PublicAdminController`

**Archivo:** `backend/src/admin/public-admin.controller.ts`

Endpoints públicos para redirecciones desde emails:

1. **GET `/admin/approve-link/:token`**

   - Si el superadmin **tiene sesión activa** → Redirige a: `http://localhost:4201/dashboard/approve-request/:token`
   - Si **NO tiene sesión** → Redirige a: `http://localhost:4201/login?action=approve&token=:token`

2. **GET `/admin/reject-link/:token`**
   - Si el superadmin **tiene sesión activa** → Redirige a: `http://localhost:4201/dashboard/approve-request/:token`
   - Si **NO tiene sesión** → Redirige a: `http://localhost:4201/login?action=reject&token=:token`

#### Endpoints Protegidos: `AdminController`

- **POST `/api/v1/admin/approve`** - Aprobar solicitud (requiere JWT de superadmin)
- **POST `/api/v1/admin/reject`** - Rechazar solicitud (requiere JWT de superadmin)
- **GET `/api/v1/admin/request/:token`** - Obtener información de solicitud (requiere JWT de superadmin)

### Frontend (`RosaNegra/fr_root`)

#### Configuración

**Puerto:** 4201 (configurado en `angular.json`)

```json
{
  "serve": {
    "options": {
      "port": 4201
    }
  }
}
```

**Environment:** `src/environments/environment.ts`

```typescript
{
  apiUrl: 'http://localhost:3000/api/v1';
}
```

#### Componentes

##### 1. LoginComponent

**Ubicación:** `src/app/features/auth/login/login.component.ts`

**Funcionalidad:**

- Detecta parámetros `action` y `token` en la URL
- Después del login exitoso, redirige automáticamente a la página de aprobación si hay una acción pendiente

**Flujo:**

```typescript
// URL: /login?action=approve&token=abc123
ngOnInit() {
  this.route.queryParams.subscribe(params => {
    this.pendingAction = {
      action: params['action'],  // 'approve' o 'reject'
      token: params['token']      // Token de la solicitud
    };
  });
}

// Después del login exitoso
if (this.pendingAction) {
  this.router.navigate([`/dashboard/approve-request/${token}`]);
}
```

##### 2. ApproveRequestComponent

**Ubicación:** `src/app/features/dashboard/approve-request/approve-request.component.ts`

**Funcionalidad:**

- Carga información de la solicitud usando el token
- Permite aprobar o rechazar la solicitud
- Muestra estados de éxito/error
- Tema verde profesional consistente con el login

**Métodos principales:**

```typescript
loadRequestInfo(); // Carga datos de la solicitud
approveRequest(); // Muestra modal de confirmación
confirmApprove(); // Ejecuta la aprobación
openRejectModal(); // Muestra modal de rechazo
rejectRequest(); // Ejecuta el rechazo con motivo
```

#### Servicios

##### AuthService

**Ubicación:** `src/app/core/services/auth.service.ts`

**Métodos agregados:**

```typescript
// Obtener información de solicitud por token
getAdminRequest(token: string): Observable<AdminRequestInfo>

// Aprobar solicitud
approveAdmin(token: string): Observable<{ message: string }>

// Rechazar solicitud
rejectAdmin(token: string, motivo: string): Observable<{ message: string }>

// Reenviar solicitud de aprobación
resendAdminApprovalRequest(email: string): Observable<ResendAdminApprovalResponse>
```

**Interface AdminRequestInfo:**

```typescript
{
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  fecha_solicitud: string;
  ip: string;
  user_agent: string;
}
```

#### Rutas

**Archivo:** `src/app/app.routes.ts`

```typescript
{
  path: 'login',
  loadComponent: () => LoginComponent
},
{
  path: 'dashboard/approve-request/:token',
  loadComponent: () => ApproveRequestComponent
}
```

## 🔄 Flujo Completo

### Caso 1: Superadmin SIN sesión activa

1. **Email recibido** con link: `http://localhost:3000/admin/approve-link/abc123`
2. **Backend valida** el token y verifica que no hay sesión
3. **Redirección** a: `http://localhost:4201/login?action=approve&token=abc123`
4. **LoginComponent** detecta los parámetros y guarda `pendingAction`
5. **Superadmin ingresa** credenciales
6. **Login exitoso**, el componente detecta la acción pendiente
7. **Redirección automática** a: `http://localhost:4201/dashboard/approve-request/abc123`
8. **ApproveRequestComponent** carga la información y muestra opciones
9. **Superadmin aprueba/rechaza** la solicitud
10. **Redirección** al dashboard después de 2 segundos

### Caso 2: Superadmin CON sesión activa

1. **Email recibido** con link: `http://localhost:3000/admin/approve-link/abc123`
2. **Backend valida** el token y detecta sesión activa (JWT en cookies)
3. **Redirección directa** a: `http://localhost:4201/dashboard/approve-request/abc123`
4. **ApproveRequestComponent** carga la información inmediatamente
5. **Superadmin aprueba/rechaza** la solicitud
6. **Redirección** al dashboard

## 🎨 Diseño

### Tema Verde Profesional

- Color primario: `#00c853` (Verde suave)
- Color secundario: `#00e676` (Verde claro)
- Fondo oscuro: `#0a0a0a`
- Cards: `rgba(18, 18, 18, 0.95)`

### Componentes UI

- **Loading states** con spinners animados
- **Modales** de confirmación para aprobar/rechazar
- **Estados de éxito** con overlay animado
- **Mensajes de error** con diseño destacado
- **Badges de estado** (Pendiente/Aprobado/Rechazado)
- **Responsive design** para móviles

## 🧪 Pruebas

### Verificar configuración:

```bash
# 1. Verificar puerto en fr_root
cd RosaNegra/fr_root
cat angular.json | grep -A5 "serve"

# 2. Verificar variables de entorno en backend
cd ../backend
cat .env | grep -E "FRONTEND_URL|FR_ROOT_URL"

# 3. Iniciar backend
pnpm run start:dev

# 4. En otra terminal, iniciar fr_root
cd ../fr_root
pnpm run start
# Debe iniciar en http://localhost:4201
```

### Flujo de prueba manual:

1. **Registrar un administrador** desde el portal principal
2. **Verificar email** con el código de 6 dígitos
3. **Revisar inbox** del superadmin para el email de aprobación
4. **Hacer clic** en "Aprobar" o "Rechazar" en el email
5. **Verificar redirección** al login o a la página de aprobación
6. **Completar el flujo** de aprobación/rechazo

## 📝 Notas Importantes

1. **Puerto 4201**: El portal `fr_root` DEBE correr en el puerto 4201 para que las redirecciones funcionen correctamente.

2. **Variables de entorno**: Asegúrate de que `FR_ROOT_URL` esté configurada en el backend `.env`.

3. **Tokens JWT**: El sistema verifica si hay un JWT válido en cookies o headers para determinar si el usuario tiene sesión activa.

4. **Estados de solicitud**: Una solicitud solo puede ser aprobada/rechazada si está en estado "pendiente".

5. **Seguridad**: Todos los endpoints de aprobación/rechazo requieren autenticación JWT con rol de superadmin.

## 🔧 Solución de Problemas

### Error: "Token no encontrado"

- Verificar que el token en la URL es válido
- Revisar que la solicitud no haya expirado

### Error: "No tienes permisos"

- Verificar que el usuario logueado es superadmin
- Revisar que el JWT es válido y no ha expirado

### Redirección incorrecta

- Verificar `FR_ROOT_URL` en backend `.env`
- Verificar que fr_root está corriendo en puerto 4201

### Sesión no se mantiene

- Verificar que los tokens se están guardando en localStorage
- Verificar que el AuthService está inyectando correctamente el JWT en los headers
