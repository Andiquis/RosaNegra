# 📋 API de Solicitudes de Sucursal

Sistema de gestión de solicitudes de usuarios para unirse a sucursales de empresas.

## 📌 Flujo General

1. **Usuario se registra** normalmente en el sistema
2. **Durante o después del registro**, proporciona el **código de sucursal**
3. Se crea una **solicitud pendiente** en `t_solicitudes_sucursal`
4. **Admin de la sucursal** ve la solicitud y decide:
   - ✅ **Aprobar**: Se crea el personal y se asigna a la sucursal
   - ❌ **Rechazar**: Se marca como rechazada con motivo
5. Usuario puede ver el estado de sus solicitudes

---

## 🔐 Endpoints

Todos los endpoints requieren autenticación JWT (excepto donde se indique).

### Base URL

```
http://localhost:3000/solicitudes-sucursal
```

---

## 👤 Endpoints para Usuarios

### 1. Crear Solicitud para Unirse a Sucursal

**POST** `/solicitudes-sucursal`

Usuario solicita unirse a una sucursal proporcionando su código.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token>"
}
```

**Body:**

```json
{
  "codigo_sucursal": "SUC-001",
  "mensaje_usuario": "Me gustaría formar parte del equipo de ventas"
}
```

**Respuesta Exitosa (201):**

```json
{
  "id_solicitud": 1,
  "id_usuario": 25,
  "codigo_sucursal": "SUC-001",
  "id_sucursal": 3,
  "estado": "pendiente",
  "mensaje_usuario": "Me gustaría formar parte del equipo de ventas",
  "fecha_solicitud": "2025-12-01T10:30:00.000Z"
}
```

**Errores:**

- `404`: Código de sucursal no encontrado o sucursal inactiva
- `409`: Ya existe una solicitud pendiente o ya es parte del personal

---

### 2. Ver Mis Solicitudes

**GET** `/solicitudes-sucursal/mis-solicitudes`

Usuario obtiene todas sus solicitudes (pendientes, aprobadas, rechazadas).

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token>"
}
```

**Respuesta (200):**

```json
[
  {
    "id_solicitud": 1,
    "codigo_sucursal": "SUC-001",
    "id_sucursal": 3,
    "estado": "pendiente",
    "mensaje_usuario": "Me gustaría formar parte del equipo",
    "motivo_rechazo": null,
    "fecha_solicitud": "2025-12-01T10:30:00.000Z",
    "fecha_respuesta": null,
    "nombre_sucursal": "Sucursal Centro",
    "direccion_sucursal": "Av. Principal 123",
    "ciudad_sucursal": "Lima",
    "nombre_empresa": "Empresa XYZ",
    "logo_url": "https://..."
  },
  {
    "id_solicitud": 2,
    "codigo_sucursal": "SUC-002",
    "estado": "rechazada",
    "motivo_rechazo": "No cumple requisitos mínimos",
    "fecha_respuesta": "2025-11-28T14:20:00.000Z",
    "nombre_sucursal": "Sucursal Norte"
  }
]
```

---

### 3. Cancelar Mi Solicitud

**POST** `/solicitudes-sucursal/:id/cancelar`

Usuario puede cancelar su solicitud mientras esté **pendiente**.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token>"
}
```

**Parámetros URL:**

- `id`: ID de la solicitud

**Respuesta (200):**

```json
{
  "success": true,
  "message": "Solicitud cancelada exitosamente"
}
```

**Errores:**

- `403`: No puedes cancelar esta solicitud (no es tuya)
- `404`: Solicitud no encontrada
- `400`: La solicitud ya fue procesada (no está pendiente)

---

## 👨‍💼 Endpoints para Administradores

### 4. Ver Solicitudes de Mi Sucursal

**GET** `/solicitudes-sucursal/sucursal/:id_sucursal`

Admin obtiene todas las solicitudes de una sucursal específica.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token_admin>"
}
```

**Parámetros URL:**

- `id_sucursal`: ID de la sucursal

**Query Params (opcionales):**

- `estado`: `pendiente` | `aprobada` | `rechazada`

**Ejemplo:**

```
GET /solicitudes-sucursal/sucursal/3?estado=pendiente
```

**Respuesta (200):**

```json
[
  {
    "id_solicitud": 1,
    "id_usuario": 25,
    "codigo_sucursal": "SUC-001",
    "id_sucursal": 3,
    "estado": "pendiente",
    "mensaje_usuario": "Tengo experiencia en ventas",
    "motivo_rechazo": null,
    "fecha_solicitud": "2025-12-01T10:30:00.000Z",
    "fecha_respuesta": null,
    "respondido_por": null,
    "nombre_user": "Juan Pérez",
    "email_user": "juan@mail.com",
    "telefono_user": "999999999",
    "dni_user": "12345678",
    "foto_url_user": "https://...",
    "respondido_por_nombre": null
  }
]
```

---

### 5. Ver Solicitudes de Toda Mi Empresa

**GET** `/solicitudes-sucursal/empresa/:id_empresa`

Admin de empresa obtiene solicitudes de **todas** sus sucursales.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token_admin>"
}
```

**Parámetros URL:**

- `id_empresa`: ID de la empresa

**Query Params (opcionales):**

- `estado`: `pendiente` | `aprobada` | `rechazada`

**Ejemplo:**

```
GET /solicitudes-sucursal/empresa/1?estado=pendiente
```

**Respuesta (200):**

```json
[
  {
    "id_solicitud": 1,
    "id_usuario": 25,
    "estado": "pendiente",
    "nombre_user": "Juan Pérez",
    "email_user": "juan@mail.com",
    "telefono_user": "999999999",
    "nombre_sucursal": "Sucursal Centro",
    "ciudad_sucursal": "Lima"
  },
  {
    "id_solicitud": 2,
    "id_usuario": 26,
    "estado": "pendiente",
    "nombre_user": "María García",
    "email_user": "maria@mail.com",
    "telefono_user": "988888888",
    "nombre_sucursal": "Sucursal Norte",
    "ciudad_sucursal": "Trujillo"
  }
]
```

---

### 6. Ver Detalle de una Solicitud

**GET** `/solicitudes-sucursal/:id`

Obtiene toda la información de una solicitud.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token>"
}
```

**Parámetros URL:**

- `id`: ID de la solicitud

**Respuesta (200):**

```json
{
  "id_solicitud": 1,
  "id_usuario": 25,
  "codigo_sucursal": "SUC-001",
  "id_sucursal": 3,
  "estado": "pendiente",
  "mensaje_usuario": "Tengo experiencia en ventas",
  "motivo_rechazo": null,
  "fecha_solicitud": "2025-12-01T10:30:00.000Z",
  "fecha_respuesta": null,
  "respondido_por": null,
  "nombre_user": "Juan Pérez",
  "email_user": "juan@mail.com",
  "telefono_user": "999999999",
  "dni_user": "12345678",
  "direccion_user": "Calle Los Olivos 456",
  "foto_url_user": "https://...",
  "nombre_sucursal": "Sucursal Centro",
  "direccion_sucursal": "Av. Principal 123",
  "ciudad_sucursal": "Lima",
  "departamento_sucursal": "Lima",
  "id_empresa": 1,
  "nombre_empresa": "Empresa XYZ",
  "logo_url": "https://...",
  "respondido_por_nombre": null
}
```

---

### 7. Aprobar Solicitud ✅

**POST** `/solicitudes-sucursal/:id/aprobar`

Admin aprueba la solicitud y crea automáticamente:

1. Registro en `t_personal`
2. Asignación en `t_sucursal_personal`
3. Rol en `t_usuario_roles` (si se especifica)

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token_admin>"
}
```

**Parámetros URL:**

- `id`: ID de la solicitud

**Body:**

```json
{
  "cargo": "Vendedor",
  "departamento": "Ventas",
  "salario": 1500.0,
  "moneda": "PEN",
  "comision_porcentaje": 5.0,
  "turno": "mañana",
  "id_rol": 5,
  "es_responsable": false
}
```

**Campos del Body:**

- `cargo` **(requerido)**: Cargo del empleado
- `departamento` (opcional): Departamento
- `salario` (opcional): Salario mensual (0-999999.99)
- `moneda` (opcional): PEN | USD | EUR (default: PEN)
- `comision_porcentaje` (opcional): Comisión % (0-100)
- `turno` (opcional): mañana | tarde | noche | rotativo
- `id_rol` (opcional): ID del rol a asignar
- `es_responsable` (opcional): Si será responsable de la sucursal

**Respuesta (200):**

```json
{
  "success": true,
  "message": "Solicitud aprobada exitosamente",
  "id_personal": 42,
  "usuario": "Juan Pérez",
  "sucursal": "Sucursal Centro"
}
```

**Errores:**

- `400`: La solicitud ya fue procesada
- `403`: No tienes permisos para aprobar esta solicitud
- `404`: Solicitud no encontrada

---

### 8. Rechazar Solicitud ❌

**POST** `/solicitudes-sucursal/:id/rechazar`

Admin rechaza la solicitud con un motivo.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token_admin>"
}
```

**Parámetros URL:**

- `id`: ID de la solicitud

**Body:**

```json
{
  "motivo_rechazo": "No cumple con los requisitos mínimos para el puesto de vendedor"
}
```

**Respuesta (200):**

```json
{
  "success": true,
  "message": "Solicitud rechazada",
  "usuario": "Juan Pérez",
  "sucursal": "Sucursal Centro"
}
```

**Errores:**

- `400`: La solicitud ya fue procesada
- `403`: No tienes permisos para rechazar esta solicitud
- `404`: Solicitud no encontrada

---

### 9. Estadísticas por Sucursal

**GET** `/solicitudes-sucursal/estadisticas/sucursal/:id_sucursal`

Obtiene contadores de solicitudes por estado de una sucursal.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token_admin>"
}
```

**Parámetros URL:**

- `id_sucursal`: ID de la sucursal

**Respuesta (200):**

```json
{
  "total": 25,
  "pendientes": 5,
  "aprobadas": 18,
  "rechazadas": 2
}
```

---

### 10. Estadísticas por Empresa

**GET** `/solicitudes-sucursal/estadisticas/empresa/:id_empresa`

Obtiene contadores de solicitudes de **todas** las sucursales de la empresa.

**Headers:**

```json
{
  "Authorization": "Bearer <jwt_token_admin>"
}
```

**Parámetros URL:**

- `id_empresa`: ID de la empresa

**Respuesta (200):**

```json
{
  "total": 150,
  "pendientes": 23,
  "aprobadas": 105,
  "rechazadas": 22
}
```

---

## 🔒 Seguridad y Validaciones

### Validaciones automáticas:

✅ Usuario autenticado (JWT requerido)
✅ Código de sucursal existe y está activa
✅ No duplicar solicitudes pendientes (unique constraint)
✅ No solicitar si ya es parte del personal
✅ Admin solo puede aprobar/rechazar de su empresa
✅ Usuario solo puede cancelar sus propias solicitudes
✅ No se puede procesar solicitud ya aprobada/rechazada

---

## 🎯 Casos de Uso

### Caso 1: Usuario Nuevo se Registra

```bash
# 1. Usuario se registra normalmente
POST /auth/register
{
  "nombre": "Juan Pérez",
  "email": "juan@mail.com",
  "password": "Password123!"
}

# 2. Usuario solicita unirse a sucursal
POST /solicitudes-sucursal
{
  "codigo_sucursal": "SUC-001",
  "mensaje_usuario": "Tengo 5 años de experiencia en ventas"
}

# 3. Usuario verifica estado
GET /solicitudes-sucursal/mis-solicitudes
```

### Caso 2: Admin Revisa y Aprueba

```bash
# 1. Admin ve solicitudes pendientes
GET /solicitudes-sucursal/sucursal/3?estado=pendiente

# 2. Admin revisa detalle
GET /solicitudes-sucursal/1

# 3. Admin aprueba con datos del puesto
POST /solicitudes-sucursal/1/aprobar
{
  "cargo": "Vendedor Senior",
  "departamento": "Ventas",
  "salario": 2000.00,
  "turno": "mañana",
  "id_rol": 5
}
```

### Caso 3: Admin Rechaza

```bash
POST /solicitudes-sucursal/1/rechazar
{
  "motivo_rechazo": "No cumple con la experiencia mínima requerida de 3 años"
}
```

---

## 📊 Base de Datos

### Tabla: `t_solicitudes_sucursal`

```sql
CREATE TABLE t_solicitudes_sucursal (
  id_solicitud BIGINT AUTO_INCREMENT PRIMARY KEY,
  id_usuario BIGINT NOT NULL,
  codigo_sucursal VARCHAR(20) NOT NULL,
  id_sucursal BIGINT NOT NULL,
  estado ENUM('pendiente', 'aprobada', 'rechazada') DEFAULT 'pendiente',
  mensaje_usuario TEXT,
  motivo_rechazo TEXT,
  fecha_solicitud DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_respuesta DATETIME,
  respondido_por BIGINT,
  UNIQUE KEY uk_usuario_sucursal (id_usuario, id_sucursal),
  FOREIGN KEY (id_usuario) REFERENCES t_usuarios(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_sucursal) REFERENCES t_sucursales(id_sucursal) ON DELETE CASCADE,
  FOREIGN KEY (respondido_por) REFERENCES t_usuarios(id_usuario) ON DELETE SET NULL
);
```

---

## 🚀 Testing

### Postman Collection

Importa la colección de Postman (próximamente) para probar todos los endpoints.

### Swagger UI

Documentación interactiva disponible en:

```
http://localhost:3000/api
```

---

## 📝 Notas Importantes

1. **No se puede duplicar solicitudes**: Un usuario no puede tener 2 solicitudes pendientes a la misma sucursal (constraint `uk_usuario_sucursal`)

2. **Aprobación crea todo**: Al aprobar, se crea automáticamente:
   - Registro de personal
   - Asignación a sucursal
   - Rol (si se especifica)

3. **Permisos de Admin**: El admin debe ser personal activo de la empresa para aprobar/rechazar solicitudes

4. **Estados finales**: Una vez aprobada o rechazada, la solicitud no se puede volver a procesar

5. **Cancelación solo pendientes**: El usuario solo puede cancelar sus solicitudes mientras estén pendientes

---

## 🐛 Troubleshooting

### Error: "Código de sucursal no encontrado"

- Verifica que el código exista en `t_sucursales`
- Verifica que la sucursal esté activa (`estado_sucursal = 'activa'`)

### Error: "Ya existe una solicitud pendiente"

- El usuario ya solicitó unirse a esa sucursal
- Debe cancelar la solicitud anterior o esperar respuesta

### Error: "Ya eres parte del personal"

- El usuario ya fue aprobado y está en `t_sucursal_personal`
- No puede volver a solicitar unirse

### Error: "No tienes permisos"

- El admin debe ser personal activo de la empresa (`t_personal`)
- Verifica el token JWT y los roles

---

## 📧 Soporte

Para reportar problemas o sugerencias, contacta al equipo de desarrollo.
