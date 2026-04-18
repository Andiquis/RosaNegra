# 🔧 Configuración de Aprobación de Administradores

## Problema Detectado

Cuando haces clic en el botón "Aprobar" del email, te redirige a la página principal en lugar del login de superadmin.

## Causa

Faltan variables de entorno en el archivo `.env` del backend.

## Solución

### 1. Configurar Variables de Entorno del Backend

Edita tu archivo `/home/andi/vXcode/RosaNegra/backend/.env` y asegúrate de tener estas líneas:

```bash
# URLs Configuration
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:4200
```

**IMPORTANTE:**

- `BACKEND_URL` es la URL donde corre tu backend NestJS (normalmente puerto 3000)
- `FRONTEND_URL` es la URL donde corre tu frontend Angular (normalmente puerto 4200)
- Si tu frontend corre en otro puerto (ej: 3001), cámbialo: `FRONTEND_URL=http://localhost:3001`

### 2. Reiniciar el Backend

Después de modificar el `.env`, debes reiniciar el servidor backend:

```bash
cd /home/andi/vXcode/RosaNegra/backend
npm run start:dev
```

## ¿Cómo Funciona?

### Flujo Completo

1. **Email a Superadmin:**

   - El email contiene links que apuntan al BACKEND:
   - Aprobar: `http://localhost:3000/admin/approve-link/{token}`
   - Rechazar: `http://localhost:3000/admin/reject-link/{token}`

2. **Backend Valida Sesión:**

   - Si hay sesión activa de superadmin → Redirige a: `http://localhost:4200/superadmin/approve-request/{token}`
   - Si NO hay sesión → Redirige a: `http://localhost:4200/login?type=superadmin&action=approve&token={token}`

3. **Frontend (Login):**

   - Si no hay sesión, detecta los parámetros: `type=superadmin`, `action=approve`, `token=xxx`
   - Después del login exitoso, redirige automáticamente a la página de aprobación

4. **Frontend (Página de Aprobación):**
   - Muestra información del solicitante
   - Permite aprobar o rechazar la solicitud

## Verificar Configuración

### 1. Verifica que el backend esté usando las URLs correctas:

```bash
cd /home/andi/vXcode/RosaNegra/backend
cat .env | grep URL
```

Deberías ver:

```
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:4200
```

### 2. Verifica que el frontend esté corriendo:

```bash
# Verifica el puerto donde corre Angular
cd /home/andi/vXcode/RosaNegra/frontend
npm run start
# Debería decir algo como: "Local: http://localhost:4200"
```

### 3. Prueba el flujo manualmente:

Abre tu navegador y prueba esta URL directamente:

```
http://localhost:3000/admin/approve-link/TOKEN_DE_PRUEBA
```

**Resultado esperado:**

- Si NO tienes sesión → Te redirige a: `http://localhost:4200/login?type=superadmin&action=approve&token=TOKEN_DE_PRUEBA`
- Si tienes sesión de superadmin → Te redirige a: `http://localhost:4200/superadmin/approve-request/TOKEN_DE_PRUEBA`

## Problemas Comunes

### ❌ Me redirige a la página principal (`http://localhost:4200`)

**Causa:** La variable `FRONTEND_URL` no está definida en el `.env` o está mal configurada.

**Solución:**

1. Agrega `FRONTEND_URL=http://localhost:4200` a tu `.env`
2. Reinicia el backend

### ❌ El link del email apunta a `undefined/admin/approve-link/{token}`

**Causa:** La variable `BACKEND_URL` no está definida en el `.env`.

**Solución:**

1. Agrega `BACKEND_URL=http://localhost:3000` a tu `.env`
2. Reinicia el backend
3. Registra un nuevo admin para recibir un nuevo email con la URL correcta

### ❌ Error 404 al hacer clic en el link

**Causa:** El backend no está corriendo o está corriendo en otro puerto.

**Solución:**

1. Verifica que el backend esté corriendo: `cd backend && npm run start:dev`
2. Verifica el puerto en la consola del backend
3. Actualiza `BACKEND_URL` en el `.env` si es necesario

### ❌ Me muestra error "Solicitud no encontrada"

**Causa:** El token ha expirado (7 días) o es inválido.

**Solución:**

1. Registra un nuevo administrador para generar una nueva solicitud
2. Haz clic en el link del nuevo email

## Rutas del Sistema

### Backend (Endpoints Públicos)

- `GET /admin/approve-link/:token` → Valida sesión y redirige
- `GET /admin/reject-link/:token` → Valida sesión y redirige

### Backend (Endpoints Protegidos - Requieren Superadmin)

- `GET /admin/request/:token` → Obtiene info de la solicitud
- `POST /admin/approve` → Aprueba la solicitud
- `POST /admin/reject` → Rechaza la solicitud

### Frontend (Rutas)

- `/login?type=superadmin&action=approve&token=xxx` → Login con acción pendiente
- `/superadmin/approve-request/:token` → Página de aprobación (protegida)
- `/superadmin/reject-request/:token` → Página de rechazo (protegida)
- `/superadmin/dashboard` → Dashboard de superadmin

## Testing Rápido

Para probar que todo funciona:

### 1. Registrar un Admin de Prueba

```bash
# Endpoint: POST http://localhost:3000/admin/register
curl -X POST http://localhost:3000/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Admin Prueba",
    "email": "admin.prueba@test.com",
    "password": "password123",
    "telefono": "999888777",
    "mensaje": "Solicitud de prueba para verificar el sistema"
  }'
```

### 2. Verificar Email

Revisa tu bandeja de entrada (o logs del backend si usas Ethereal) y copia el código de 6 dígitos.

```bash
# Endpoint: POST http://localhost:3000/admin/verify-email
curl -X POST http://localhost:3000/admin/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin.prueba@test.com",
    "code": "123456"
  }'
```

### 3. Verificar Email a Superadmin

Deberías recibir un email en las cuentas de todos los superadmins con el link de aprobación.

### 4. Probar el Link

Haz clic en "Aprobar Solicitud" y verifica que:

- Te redirige al login si no tienes sesión
- Te redirige a la página de aprobación si ya estás logueado como superadmin

## Resumen de Cambios Realizados

✅ Backend: Corregida ruta de redirección de `/login/superadmin` a `/login?type=superadmin`  
✅ Frontend: Agregada ruta `/superadmin/reject-request/:token`  
✅ Variables: Documentadas `BACKEND_URL` y `FRONTEND_URL` en `.env.example`

## Próximos Pasos

1. ✅ Configurar tu archivo `.env` con las URLs correctas
2. ✅ Reiniciar el backend
3. ✅ Registrar un nuevo admin de prueba
4. ✅ Verificar que el email contenga las URLs correctas
5. ✅ Probar el flujo completo de aprobación

---

Si sigues teniendo problemas después de seguir estos pasos, por favor comparte:

- El contenido de tu archivo `.env` (sin passwords)
- El puerto donde corre tu frontend
- El puerto donde corre tu backend
- El link exacto que aparece en el email
