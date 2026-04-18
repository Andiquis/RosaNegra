# 📋 Frontend - Sistema de Solicitudes de Sucursal

Módulo completo para que los usuarios soliciten unirse a sucursales mediante un código.

## 🎯 Características

✅ **Formulario independiente** - No mezcla con login/registro
✅ **Detección automática de autenticación** - Muestra opciones si no está logueado
✅ **Preservación de datos** - Guarda el código ingresado durante login/registro
✅ **Vista de solicitudes** - Lista todas las solicitudes del usuario
✅ **Cancelación** - Permite cancelar solicitudes pendientes
✅ **Responsive** - Adaptado a móviles y tablets
✅ **Animaciones** - Transiciones suaves y UI moderna

---

## 📁 Estructura de Archivos

```
src/app/features/solicitud-sucursal/
├── components/
│   ├── crear-solicitud.component.ts
│   ├── crear-solicitud.component.html
│   ├── crear-solicitud.component.scss
│   ├── mis-solicitudes.component.ts
│   ├── mis-solicitudes.component.html
│   └── mis-solicitudes.component.scss
├── services/
│   └── solicitud-sucursal.service.ts
└── models/
    └── solicitud.model.ts
```

---

## 🔗 Rutas Configuradas

| Ruta                           | Componente                | Guard       | Descripción                                                              |
| ------------------------------ | ------------------------- | ----------- | ------------------------------------------------------------------------ |
| `/solicitudes/crear`           | `CrearSolicitudComponent` | -           | Formulario para crear solicitud (público pero requiere auth para enviar) |
| `/solicitudes/mis-solicitudes` | `MisSolicitudesComponent` | `AuthGuard` | Lista de solicitudes del usuario                                         |

---

## 🚀 Flujo de Usuario

### Caso 1: Usuario No Autenticado

```
1. Usuario accede a /solicitudes/crear
   ↓
2. Ingresa código de sucursal (opcional mensaje)
   ↓
3. Sistema detecta que no está autenticado
   ↓
4. Muestra opciones: "Iniciar Sesión" o "Crear Cuenta"
   ↓
5. Usuario hace clic en cualquier opción
   ↓
6. Se guarda el código en sessionStorage
   ↓
7. Redirige a login/register con returnUrl=/solicitudes/crear
   ↓
8. Usuario completa autenticación
   ↓
9. Vuelve a /solicitudes/crear con el código preservado
   ↓
10. Envía la solicitud exitosamente
```

### Caso 2: Usuario Ya Autenticado

```
1. Usuario accede a /solicitudes/crear
   ↓
2. Ingresa código de sucursal + mensaje opcional
   ↓
3. Clic en "Enviar Solicitud"
   ↓
4. Backend valida y crea solicitud
   ↓
5. Redirige a /solicitudes/mis-solicitudes
```

### Caso 3: Ver Mis Solicitudes

```
1. Usuario autenticado accede a /solicitudes/mis-solicitudes
   ↓
2. Sistema carga todas sus solicitudes
   ↓
3. Usuario ve estado (pendiente/aprobada/rechazada)
   ↓
4. Puede cancelar las pendientes
   ↓
5. Puede crear nueva solicitud desde aquí
```

---

## 🎨 Componentes

### 1. CrearSolicitudComponent

**Propósito:** Formulario para crear una nueva solicitud

**Características:**

- ✅ Detección automática de autenticación
- ✅ Validación de formulario (código obligatorio, mensaje opcional)
- ✅ Preservación de datos en sessionStorage
- ✅ Redirección inteligente post-login
- ✅ Mensajes de éxito/error
- ✅ Diseño moderno con gradientes

**Campos del Formulario:**

```typescript
{
  codigo_sucursal: string (requerido, max 20 chars)
  mensaje_usuario: string (opcional, max 500 chars)
}
```

**Estados Visuales:**

- 🔓 **No autenticado**: Muestra tarjeta con opciones de login/registro
- 🔐 **Autenticado**: Muestra formulario completo
- ⏳ **Enviando**: Botón con spinner
- ✅ **Éxito**: Alerta verde + redirección automática
- ❌ **Error**: Alerta roja con mensaje

### 2. MisSolicitudesComponent

**Propósito:** Lista de todas las solicitudes del usuario

**Características:**

- ✅ Grid responsive de cards
- ✅ Badges de estado con colores
- ✅ Información completa de empresa/sucursal
- ✅ Botón cancelar (solo pendientes)
- ✅ Motivo de rechazo visible
- ✅ Empty state cuando no hay solicitudes

**Estructura de Card:**

```
┌─────────────────────────────────────┐
│ [Logo] Empresa XYZ    [Badge Estado]│
│        Sucursal Centro              │
├─────────────────────────────────────┤
│ Código: SUC-001                     │
│ Ubicación: Lima                     │
│ Enviada: 1 dic 2025, 10:30         │
│                                      │
│ Tu mensaje: ...                     │
│ Motivo rechazo: ... (si aplica)    │
├─────────────────────────────────────┤
│           [Botón Cancelar]          │
└─────────────────────────────────────┘
```

---

## 🔌 Servicio: SolicitudSucursalService

**Ubicación:** `services/solicitud-sucursal.service.ts`

**Métodos Disponibles:**

```typescript
// Crear nueva solicitud
crearSolicitud(dto: CrearSolicitudDto): Observable<SolicitudSucursal>

// Obtener mis solicitudes
obtenerMisSolicitudes(): Observable<SolicitudUsuario[]>

// Cancelar solicitud
cancelarSolicitud(id: number): Observable<{success: boolean, message: string}>

// Obtener detalle
obtenerDetalleSolicitud(id: number): Observable<SolicitudDetalle>

// Para admins
obtenerSolicitudesSucursal(id_sucursal: number, estado?: EstadoSolicitud)
obtenerSolicitudesEmpresa(id_empresa: number, estado?: EstadoSolicitud)
```

---

## 📊 Modelos TypeScript

```typescript
export enum EstadoSolicitud {
  PENDIENTE = 'pendiente',
  APROBADA = 'aprobada',
  RECHAZADA = 'rechazada',
}

export interface CrearSolicitudDto {
  codigo_sucursal: string;
  mensaje_usuario?: string;
}

export interface SolicitudUsuario {
  id_solicitud: number;
  codigo_sucursal: string;
  estado: EstadoSolicitud;
  mensaje_usuario?: string;
  motivo_rechazo?: string;
  fecha_solicitud: string;
  fecha_respuesta?: string;
  nombre_sucursal: string;
  ciudad_sucursal?: string;
  nombre_empresa: string;
  logo_url?: string;
}
```

---

## 🎨 Diseño Visual

### Colores Principales

```scss
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$success: #d4edda;
$error: #f8d7da;
$warning: #fff3cd;
$background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
```

### Animaciones

- ✨ `slideUp` - Entrada de cards
- ✨ `fadeIn` - Aparición suave
- ✨ `slideDown` - Alertas
- ✨ `slideIn` - Elementos laterales

### Responsive Breakpoints

- **Desktop**: > 768px (grid de 2-3 columnas)
- **Tablet**: 768px - 480px (grid de 1-2 columnas)
- **Mobile**: < 480px (1 columna)

---

## 🔐 Integración con Autenticación

### Preservación de Datos

El componente guarda temporalmente el código de sucursal cuando el usuario no está autenticado:

```typescript
// Al hacer clic en "Iniciar Sesión" o "Crear Cuenta"
sessionStorage.setItem('pending_sucursal_code', codigoSucursal);

// Después del login/registro, recuperar:
const codigoGuardado = sessionStorage.getItem('pending_sucursal_code');
if (codigoGuardado) {
  this.solicitudForm.patchValue({ codigo_sucursal: codigoGuardado });
  sessionStorage.removeItem('pending_sucursal_code');
}
```

### Query Params

```typescript
// Al redirigir a login
this.router.navigate(['/auth/login'], {
  queryParams: { returnUrl: '/solicitudes/crear' },
});

// El login redirige de vuelta automáticamente
```

---

## 🧪 Testing Manual

### Test 1: Usuario No Autenticado

```
1. Cerrar sesión
2. Ir a: http://localhost:4200/solicitudes/crear
3. Verificar: Muestra opciones de login/registro
4. Ingresar código "SUC-001"
5. Clic en "Iniciar Sesión"
6. Verificar: Redirige a login con returnUrl
7. Login exitoso
8. Verificar: Vuelve a crear solicitud con código preservado
9. Agregar mensaje opcional
10. Enviar solicitud
11. Verificar: Redirige a mis-solicitudes
```

### Test 2: Usuario Autenticado

```
1. Estar logueado
2. Ir a: http://localhost:4200/solicitudes/crear
3. Verificar: Muestra formulario directo
4. Ingresar código "SUC-002"
5. Agregar mensaje "Tengo experiencia en ventas"
6. Enviar
7. Verificar: Mensaje de éxito + redirección
```

### Test 3: Ver Mis Solicitudes

```
1. Estar logueado
2. Ir a: http://localhost:4200/solicitudes/mis-solicitudes
3. Verificar: Lista con todas las solicitudes
4. Verificar: Estados correctos (pendiente/aprobada/rechazada)
5. Solicitud pendiente → Clic en "Cancelar"
6. Confirmar cancelación
7. Verificar: Desaparece de la lista
```

---

## 📝 Mensajes de Usuario

### Éxito

```
✅ ¡Solicitud enviada exitosamente! El administrador la revisará pronto.
✅ Solicitud cancelada exitosamente
```

### Errores

```
❌ Debes iniciar sesión o registrarte para enviar una solicitud
❌ No se encontró una sucursal activa con el código: SUC-XXX
❌ Ya tienes una solicitud pendiente para la sucursal: Sucursal Centro
❌ Ya eres parte del personal de la sucursal: Sucursal Centro
❌ Error al enviar la solicitud. Intenta nuevamente.
```

---

## 🔄 Estados de Solicitud

| Estado      | Badge Color | Icono           | Descripción                         |
| ----------- | ----------- | --------------- | ----------------------------------- |
| `pendiente` | 🟡 Amarillo | fa-clock        | Esperando revisión del admin        |
| `aprobada`  | 🟢 Verde    | fa-check-circle | Aprobada - Ya es parte del personal |
| `rechazada` | 🔴 Rojo     | fa-times-circle | Rechazada con motivo                |

---

## 🚧 Próximas Mejoras

1. ✨ **Notificaciones en tiempo real** (WebSocket)
2. 📧 **Emails automáticos** al cambiar estado
3. 🔔 **Badge en navbar** con contador de pendientes
4. 📊 **Panel admin** para gestionar solicitudes
5. 🖼️ **Upload de CV/documentos** adjuntos
6. 💬 **Chat interno** usuario-admin
7. 📱 **Notificaciones push**
8. 🎯 **Auto-completar** códigos de sucursal

---

## 🐛 Troubleshooting

### Error: "Cannot find module AuthService"

```bash
# Verificar que el import sea correcto
import { AuthService } from '../../../core/services/auth.service';
```

### Error: "Cannot read property 'value' of undefined"

```typescript
// Verificar que el FormControl exista antes de acceder
this.solicitudForm.get('codigo_sucursal')?.value;
```

### Código no se preserva después del login

```typescript
// Verificar que se guarde en sessionStorage:
sessionStorage.setItem('pending_sucursal_code', codigo);

// Y se recupere en ngOnInit:
ngOnInit() {
  const codigo = sessionStorage.getItem('pending_sucursal_code');
  if (codigo) {
    this.solicitudForm.patchValue({ codigo_sucursal: codigo });
    sessionStorage.removeItem('pending_sucursal_code');
  }
}
```

---

## 📞 Soporte

Para reportar bugs o solicitar features, contacta al equipo de desarrollo.

---

## ✅ Checklist de Implementación

- [x] Modelos TypeScript creados
- [x] Servicio con todos los endpoints
- [x] Componente CrearSolicitud completo
- [x] Componente MisSolicitudes completo
- [x] Rutas configuradas en app.routes.ts
- [x] Estilos responsive
- [x] Animaciones implementadas
- [x] Preservación de datos en sessionStorage
- [x] Integración con AuthService
- [x] Validaciones de formulario
- [x] Mensajes de éxito/error
- [x] Guards de autenticación
- [ ] Testing E2E (pendiente)
- [ ] Panel admin (futuro)

---

**Estado:** ✅ LISTO PARA USAR

El frontend está completamente funcional y listo para interactuar con el backend.
