# 🔐 Endpoint de Login - Documentación

## Descripción General

Endpoint para autenticar usuarios registrados en el sistema. Verifica credenciales, estado del usuario y gestiona intentos fallidos con bloqueo automático.

---

## 📋 Información del Endpoint

- **URL**: `/api/v1/users/login`
- **Método HTTP**: `POST`
- **Content-Type**: `application/json`
- **Rate Limiting**: 5 intentos por minuto

---

## 📥 Request Body

```json
{
  "email": "usuario@example.com",
  "password": "MiPassword123!"
}
```

### Campos Requeridos

| Campo      | Tipo   | Validaciones                                                 | Descripción                  |
| ---------- | ------ | ------------------------------------------------------------ | ---------------------------- |
| `email`    | string | - Email válido<br>- Máx. 255 caracteres<br>- Campo requerido | Email registrado del usuario |
| `password` | string | - Campo requerido<br>- Máx. 50 caracteres                    | Contraseña del usuario       |

---

## ✅ Respuestas

### Success (200 OK)

Login exitoso. Retorna datos del usuario autenticado.

```json
{
  "message": "Login exitoso",
  "user": {
    "id": "1",
    "nombre": "Juan Pérez García",
    "email": "juan.perez@example.com",
    "telefono": "+51999999999",
    "fotoUrl": "https://example.com/photo.jpg",
    "emailVerificado": true,
    "activo": true,
    "intentosLoginFallidos": 0,
    "bloqueadoHasta": null,
    "ultimoLogin": "2025-11-08T23:00:00.000Z",
    "fechaCreacion": "2025-11-08T22:00:00.000Z",
    "fechaModificacion": "2025-11-08T23:00:00.000Z",
    "ipRegistro": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "roles": ["usuario"]
  }
}
```

**Nota**: La contraseña nunca se retorna en la respuesta.

### Error 400 - Credenciales Inválidas

```json
{
  "statusCode": 400,
  "message": "Credenciales inválidas",
  "error": "Bad Request"
}
```

### Error 400 - Email No Verificado

```json
{
  "statusCode": 400,
  "message": "Debes verificar tu email antes de iniciar sesión",
  "error": "Bad Request"
}
```

### Error 400 - Usuario Inactivo

```json
{
  "statusCode": 400,
  "message": "Usuario inactivo",
  "error": "Bad Request"
}
```

### Error 400 - Usuario Bloqueado

```json
{
  "statusCode": 400,
  "message": "Demasiados intentos fallidos. Usuario bloqueado hasta 11/8/2025, 11:15:00 PM",
  "error": "Bad Request"
}
```

### Error 400 - Usuario Temporalmente Bloqueado

```json
{
  "statusCode": 400,
  "message": "Usuario bloqueado hasta 11/8/2025, 11:15:00 PM",
  "error": "Bad Request"
}
```

### Error 400 - Validación

```json
{
  "statusCode": 400,
  "message": [
    "El email es requerido",
    "El email debe ser válido",
    "La contraseña es requerida"
  ],
  "error": "Bad Request"
}
```

### Error 429 - Demasiados Intentos

```json
{
  "statusCode": 429,
  "message": "ThrottlerException: Too Many Requests"
}
```

---

## 🔒 Características de Seguridad

### 1. Protección contra Fuerza Bruta

- **Intentos fallidos**: Se registran automáticamente
- **Bloqueo temporal**: Después de 5 intentos fallidos
- **Duración del bloqueo**: 15 minutos
- **Reset**: Los intentos se resetean después de un login exitoso

### 2. Validaciones Pre-Login

El sistema verifica automáticamente:

1. ✅ **Existencia del usuario**: Email registrado en el sistema
2. ✅ **Estado de bloqueo**: Si el usuario está bloqueado temporalmente
3. ✅ **Verificación de email**: El email debe estar verificado
4. ✅ **Usuario activo**: El usuario debe estar activo en el sistema
5. ✅ **Contraseña correcta**: Verificación con bcrypt

### 3. Rate Limiting

- **Límite**: 5 intentos por minuto
- **Por**: Dirección IP
- **Reset**: Cada 60 segundos

### 4. Auditoría

Cada login registra:

- IP del cliente
- User-Agent del navegador/aplicación
- Timestamp del último login exitoso
- Número de intentos fallidos

---

## 📝 Ejemplos de Uso

### cURL

```bash
# Login exitoso
curl -X POST http://localhost:3000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "MiPassword123!"
  }'
```

### JavaScript (Fetch)

```javascript
const login = async (email, password) => {
  try {
    const response = await fetch('http://localhost:3000/api/v1/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    const data = await response.json();
    console.log('Login exitoso:', data.user);

    // Guardar datos del usuario (localStorage, Redux, Context, etc.)
    localStorage.setItem('user', JSON.stringify(data.user));

    return data;
  } catch (error) {
    console.error('Error en login:', error.message);
    throw error;
  }
};

// Uso
login('usuario@example.com', 'MiPassword123!')
  .then((data) => console.log('Usuario autenticado:', data))
  .catch((err) => console.error('Falló el login:', err));
```

### TypeScript (Axios)

```typescript
import axios from 'axios';

interface LoginResponse {
  message: string;
  user: {
    id: string;
    nombre: string;
    email: string;
    telefono?: string;
    fotoUrl?: string;
    emailVerificado: boolean;
    activo: boolean;
    ultimoLogin: string;
    roles: string[];
  };
}

const login = async (
  email: string,
  password: string,
): Promise<LoginResponse> => {
  try {
    const response = await axios.post<LoginResponse>(
      'http://localhost:3000/api/v1/users/login',
      { email, password },
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message || 'Error en login');
    }
    throw error;
  }
};

// Uso
login('usuario@example.com', 'MiPassword123!')
  .then((data) => {
    console.log('Login exitoso:', data.user);
  })
  .catch((err) => {
    console.error('Error:', err.message);
  });
```

### Python (Requests)

```python
import requests

def login(email: str, password: str):
    url = "http://localhost:3000/api/v1/users/login"
    payload = {
        "email": email,
        "password": password
    }

    try:
        response = requests.post(url, json=payload)
        response.raise_for_status()

        data = response.json()
        print(f"Login exitoso: {data['user']['nombre']}")
        return data

    except requests.exceptions.HTTPError as err:
        error_data = err.response.json()
        print(f"Error: {error_data.get('message')}")
        raise
    except requests.exceptions.RequestException as err:
        print(f"Error de conexión: {err}")
        raise

# Uso
try:
    result = login("usuario@example.com", "MiPassword123!")
    print(f"Usuario ID: {result['user']['id']}")
except Exception as e:
    print(f"Falló el login: {e}")
```

---

## 🧪 Testing

### Script de Prueba Automatizado

Ejecuta el script de prueba incluido:

```bash
cd backend
./scripts/test-login.sh
```

El script prueba:

- ✅ Login exitoso
- ❌ Contraseña incorrecta
- ❌ Usuario no existente
- ❌ Email inválido
- ❌ Campos vacíos

### Pruebas Manuales en Swagger

1. Accede a: `http://localhost:3000/api/docs`
2. Busca el endpoint `POST /users/login`
3. Click en "Try it out"
4. Ingresa credenciales de prueba
5. Click en "Execute"

---

## 🔄 Flujo de Autenticación Completo

```
┌─────────────────┐
│  Cliente envía  │
│ email/password  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Valida formato  │◄─── Email válido, campos requeridos
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Busca usuario   │◄─── Usuario existe en BD
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Verifica bloqueo│◄─── ¿Bloqueado temporalmente?
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Verifica email  │◄─── ¿Email verificado?
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Verifica activo │◄─── ¿Usuario activo?
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Verifica        │
│ contraseña      │◄─── bcrypt.compare()
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌───────┐ ┌────────┐
│Correcto│Incorrecto│
└───┬───┘ └───┬────┘
    │         │
    │         ▼
    │    ┌─────────────────┐
    │    │ Incrementa      │
    │    │ intentos_fallidos│
    │    └────────┬────────┘
    │             │
    │        ┌────┴────┐
    │        │  >= 5?  │
    │        └────┬────┘
    │             │
    │        ┌────┴────┐
    │        │   Sí    │
    │        └────┬────┘
    │             │
    │             ▼
    │    ┌─────────────────┐
    │    │  Bloquea por    │
    │    │  15 minutos     │
    │    └────────┬────────┘
    │             │
    │             ▼
    │    ┌─────────────────┐
    │    │ Retorna error   │
    │    │   de bloqueo    │
    │    └─────────────────┘
    │
    ▼
┌─────────────────┐
│ Resetea intentos│
│ fallidos a 0    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Actualiza       │
│ ultimo_login    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Retorna datos   │
│ del usuario     │
│ (sin password)  │
└─────────────────┘
```

---

## 🚨 Manejo de Errores Común

### 1. "Credenciales inválidas"

**Causa**: Email o contraseña incorrectos

**Solución**:

- Verifica que el email esté escrito correctamente
- Verifica que la contraseña sea correcta
- Usa "Olvidé mi contraseña" si no recuerdas la contraseña

### 2. "Debes verificar tu email antes de iniciar sesión"

**Causa**: El usuario se registró pero no verificó su email

**Solución**:

- Revisa tu bandeja de entrada
- Usa el endpoint `/users/resend-verification` para recibir un nuevo código
- Verifica con el endpoint `/users/verify-email`

### 3. "Usuario bloqueado hasta..."

**Causa**: 5 o más intentos fallidos de login

**Solución**:

- Espera 15 minutos para que el bloqueo se levante automáticamente
- Verifica que estés usando la contraseña correcta
- Contacta al administrador si olvidaste tu contraseña

### 4. "Usuario inactivo"

**Causa**: El usuario fue desactivado por un administrador

**Solución**:

- Contacta al administrador del sistema
- Puede haber sido desactivado por políticas de la empresa

### 5. "Too Many Requests"

**Causa**: Más de 5 intentos en 1 minuto

**Solución**:

- Espera 60 segundos antes de intentar nuevamente
- Esto es una protección contra ataques de fuerza bruta

---

## 📊 Logs y Monitoreo

El sistema registra automáticamente:

```
[UsersService] Login exitoso para: usuario@example.com desde IP: 192.168.1.100
```

Información registrada en la base de datos:

| Campo                     | Descripción                                                                  |
| ------------------------- | ---------------------------------------------------------------------------- |
| `ultimo_login`            | Timestamp del último login exitoso                                           |
| `intentos_login_fallidos` | Contador de intentos fallidos (reset a 0 en login exitoso)                   |
| `bloqueado_hasta`         | Timestamp hasta cuando el usuario está bloqueado (null si no está bloqueado) |
| `ip_registro`             | IP desde donde se registró el usuario                                        |
| `user_agent`              | Navegador/aplicación usada en el registro                                    |

---

## 🔐 Recomendaciones de Seguridad

### Para Desarrolladores Frontend

1. **No almacenar contraseñas**: Nunca guardes contraseñas en localStorage/sessionStorage
2. **HTTPS en producción**: Siempre usa HTTPS para enviar credenciales
3. **Tokens de sesión**: Implementa JWT o sesiones para mantener al usuario autenticado
4. **Timeout de sesión**: Cierra sesión después de inactividad
5. **Mensaje genérico de error**: No especifiques si el email o la contraseña es incorrecta

### Para Usuarios

1. **Contraseñas fuertes**: Mínimo 8 caracteres con mayúsculas, minúsculas y números
2. **No reutilizar contraseñas**: Usa contraseñas únicas para cada servicio
3. **Gestor de contraseñas**: Considera usar un gestor de contraseñas
4. **Verificación de dos factores**: (Implementación futura recomendada)

---

## 🔮 Próximas Mejoras Sugeridas

1. **JWT Tokens**: Implementar autenticación basada en tokens
2. **Refresh Tokens**: Para mantener sesiones sin requerir login frecuente
3. **2FA**: Autenticación de dos factores
4. **OAuth 2.0**: Login con Google, Facebook, etc.
5. **Recuperación de contraseña**: Endpoint para resetear contraseña olvidada
6. **Historial de sesiones**: Ver dispositivos con sesión activa
7. **Logout**: Endpoint para cerrar sesión
8. **Remember me**: Opción de mantener sesión por más tiempo

---

## 📚 Referencias

- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [bcrypt](https://www.npmjs.com/package/bcrypt)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

**Última actualización**: 9 de noviembre de 2025
**Versión de la API**: v1
