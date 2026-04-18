# Colección de Requests - Módulo de Registro

## 🌐 Base URL

```
http://localhost:3000/api/v1
```

---

## 📝 1. Registro de Usuario

### Request

```http
POST /users/register
Content-Type: application/json

{
  "nombre": "Juan Pérez Gómez",
  "email": "juan.perez@example.com",
  "password": "MiPassword123!",
  "telefono": "+51 987654321",
  "fotoUrl": "https://ui-avatars.com/api/?name=Juan+Perez"
}
```

### Response (201 Created)

```json
{
  "message": "Usuario registrado exitosamente. Revisa tu email para el código de verificación.",
  "userId": "1",
  "email": "juan.perez@example.com",
  "requiresVerification": true
}
```

### Errores

```json
// 409 Conflict - Email ya existe
{
  "statusCode": 409,
  "message": "El email ya está registrado",
  "error": "Conflict"
}

// 400 Bad Request - Validación fallida
{
  "statusCode": 400,
  "message": [
    "El nombre debe tener al menos 3 caracteres",
    "La contraseña debe contener al menos una mayúscula, una minúscula y un número o carácter especial"
  ],
  "error": "Bad Request"
}
```

---

## ✅ 2. Verificar Email

### Request

```http
POST /users/verify-email
Content-Type: application/json

{
  "email": "juan.perez@example.com",
  "code": "123456"
}
```

### Response (200 OK)

```json
{
  "message": "¡Email verificado exitosamente! Ya puedes iniciar sesión.",
  "emailVerificado": true
}
```

### Errores

```json
// 404 Not Found - Usuario no existe
{
  "statusCode": 404,
  "message": "Usuario no encontrado",
  "error": "Not Found"
}

// 400 Bad Request - Código inválido
{
  "statusCode": 400,
  "message": "Código de verificación inválido",
  "error": "Bad Request"
}

// 400 Bad Request - Código expirado
{
  "statusCode": 400,
  "message": "El código de verificación ha expirado",
  "error": "Bad Request"
}

// 400 Bad Request - Ya verificado
{
  "statusCode": 400,
  "message": "El email ya ha sido verificado",
  "error": "Bad Request"
}
```

---

## 🔄 3. Reenviar Código de Verificación

### Request

```http
POST /users/resend-verification
Content-Type: application/json

{
  "email": "juan.perez@example.com"
}
```

### Response (200 OK)

```json
{
  "message": "Código de verificación reenviado exitosamente. Revisa tu email."
}
```

### Errores

```json
// 404 Not Found
{
  "statusCode": 404,
  "message": "Usuario no encontrado",
  "error": "Not Found"
}

// 400 Bad Request
{
  "statusCode": 400,
  "message": "El email ya ha sido verificado",
  "error": "Bad Request"
}
```

---

## 🧪 Variables de Entorno (Postman)

```json
{
  "base_url": "http://localhost:3000/api/v1",
  "test_email": "test@example.com",
  "test_password": "Test1234!",
  "verification_code": "123456"
}
```

---

## 📊 Rate Limits

| Endpoint                     | Límite      | Ventana  |
| ---------------------------- | ----------- | -------- |
| `/users/register`            | 5 requests  | 1 minuto |
| `/users/verify-email`        | 10 requests | 1 minuto |
| `/users/resend-verification` | 3 requests  | 1 minuto |

**Error de Rate Limit (429):**

```json
{
  "statusCode": 429,
  "message": "ThrottlerException: Too Many Requests"
}
```

---

## 📋 Casos de Prueba

### ✅ Flujo Exitoso Completo

1. **Registrar usuario**

   ```bash
   POST /users/register
   → 201 Created
   → Recibir email con código
   ```

2. **Verificar email**

   ```bash
   POST /users/verify-email
   → 200 OK
   → Recibir email de bienvenida
   ```

3. **Usuario listo para usar el sistema** ✅

---

### ⚠️ Flujo con Reenvío de Código

1. **Registrar usuario**

   ```bash
   POST /users/register
   → 201 Created
   ```

2. **Código no llega o expira**

   ```bash
   POST /users/resend-verification
   → 200 OK
   → Recibir nuevo código
   ```

3. **Verificar con nuevo código**
   ```bash
   POST /users/verify-email
   → 200 OK
   ```

---

### ❌ Casos de Error

1. **Email duplicado**

   ```bash
   POST /users/register (mismo email)
   → 409 Conflict
   ```

2. **Password débil**

   ```bash
   POST /users/register
   Body: { "password": "123" }
   → 400 Bad Request
   ```

3. **Código inválido**

   ```bash
   POST /users/verify-email
   Body: { "code": "999999" }
   → 400 Bad Request
   ```

4. **Código expirado (después de 10 min)**
   ```bash
   POST /users/verify-email
   → 400 Bad Request
   ```

---

## 🔍 Tips de Testing

1. **Usar emails temporales**:
   - https://temp-mail.org
   - https://10minutemail.com

2. **Verificar logs del servidor**:

   ```bash
   pnpm start:dev
   # Buscar: "Código de verificación: 123456"
   ```

3. **Limpiar datos de prueba**:

   ```sql
   DELETE FROM t_verification_codes WHERE email = 'test@example.com';
   DELETE FROM t_usuarios WHERE email_user = 'test@example.com';
   ```

4. **Probar expiración**:
   - Cambiar `VERIFICATION_CODE_EXPIRATION=10000` (10 segundos)
   - Registrar y esperar 11 segundos
   - Intentar verificar → Debe fallar

---

## 📦 Importar en Postman

1. Crear nueva colección: "RosaNegra - Registro"
2. Agregar los 3 endpoints
3. Configurar variable `{{base_url}}`
4. Guardar y compartir con el equipo
