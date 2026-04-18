# 🎯 Resumen: Sistema de Solicitudes de Sucursal

## ✅ Implementación Completada

Se ha creado un sistema completo de gestión de solicitudes para que usuarios se unan a sucursales.

---

## 📁 Archivos Creados

### 1. **Entity** (Base de datos)

- `entities/solicitud-sucursal.entity.ts` - Mapeo de tabla `t_solicitudes_sucursal`

### 2. **DTOs** (Validación de datos)

- `dto/crear-solicitud-sucursal.dto.ts` - Validación para crear solicitud
- `dto/aprobar-solicitud.dto.ts` - Validación para aprobar con datos de personal
- `dto/rechazar-solicitud.dto.ts` - Validación para rechazar con motivo

### 3. **Service** (Lógica de negocio)

- `solicitudes-sucursal.service.ts` - 12 métodos implementados

### 4. **Controller** (Endpoints REST)

- `solicitudes-sucursal.controller.ts` - 10 endpoints documentados con Swagger

### 5. **Module**

- `solicitudes-sucursal.module.ts` - Módulo integrado en `app.module.ts`

### 6. **Documentación**

- `README.md` - Documentación completa con ejemplos

---

## 🔌 Endpoints Disponibles

### **Para Usuarios (3 endpoints)**

| Método | Endpoint                                | Descripción                            |
| ------ | --------------------------------------- | -------------------------------------- |
| POST   | `/solicitudes-sucursal`                 | Crear solicitud con código de sucursal |
| GET    | `/solicitudes-sucursal/mis-solicitudes` | Ver mis solicitudes                    |
| POST   | `/solicitudes-sucursal/:id/cancelar`    | Cancelar mi solicitud                  |

### **Para Admins (7 endpoints)**

| Método | Endpoint                                          | Descripción                    |
| ------ | ------------------------------------------------- | ------------------------------ |
| GET    | `/solicitudes-sucursal/sucursal/:id`              | Ver solicitudes de mi sucursal |
| GET    | `/solicitudes-sucursal/empresa/:id`               | Ver solicitudes de mi empresa  |
| GET    | `/solicitudes-sucursal/:id`                       | Ver detalle de solicitud       |
| POST   | `/solicitudes-sucursal/:id/aprobar`               | ✅ Aprobar y crear personal    |
| POST   | `/solicitudes-sucursal/:id/rechazar`              | ❌ Rechazar con motivo         |
| GET    | `/solicitudes-sucursal/estadisticas/sucursal/:id` | Estadísticas sucursal          |
| GET    | `/solicitudes-sucursal/estadisticas/empresa/:id`  | Estadísticas empresa           |

---

## 🔄 Flujo Completo

### 1️⃣ Usuario se registra

```javascript
POST /auth/register
{
  "nombre": "Juan Pérez",
  "email": "juan@mail.com",
  "password": "Pass123!"
}
// Usuario queda registrado en t_usuarios
```

### 2️⃣ Usuario solicita unirse a sucursal

```javascript
POST /solicitudes-sucursal
{
  "codigo_sucursal": "SUC-001",
  "mensaje_usuario": "Tengo experiencia en ventas"
}
// Se crea registro en t_solicitudes_sucursal (estado: pendiente)
```

### 3️⃣ Admin ve solicitudes pendientes

```javascript
GET /solicitudes-sucursal/sucursal/3?estado=pendiente
// Lista todas las solicitudes de su sucursal
```

### 4️⃣ Admin aprueba la solicitud

```javascript
POST /solicitudes-sucursal/1/aprobar
{
  "cargo": "Vendedor",
  "departamento": "Ventas",
  "salario": 1500.00,
  "turno": "mañana",
  "id_rol": 5
}
// Se ejecuta transacción:
// 1. INSERT en t_personal
// 2. INSERT en t_sucursal_personal
// 3. INSERT en t_usuario_roles (si id_rol presente)
// 4. UPDATE t_solicitudes_sucursal (estado: aprobada)
```

---

## 🛡️ Validaciones Implementadas

✅ **JWT requerido** en todos los endpoints
✅ **Código de sucursal válido** y activa
✅ **No duplicar solicitudes** (constraint único)
✅ **No solicitar si ya es personal**
✅ **Admin solo aprueba de su empresa**
✅ **Usuario solo cancela sus solicitudes**
✅ **No reprocesar solicitudes finales**
✅ **Transacciones seguras** (rollback en errores)

---

## 📊 Base de Datos

### Tabla: `t_solicitudes_sucursal`

**Campos clave:**

- `token` - No se usa en esta implementación simplificada
- `codigo_sucursal` - El usuario lo escribe al registrarse
- `id_sucursal` - Se obtiene automáticamente del código
- `estado` - pendiente → aprobada/rechazada
- `mensaje_usuario` - Mensaje opcional del solicitante
- `motivo_rechazo` - Si fue rechazada, por qué

**Constraints:**

- `uk_usuario_sucursal` - Un usuario no puede solicitar 2 veces a la misma sucursal

---

## 🎨 Frontend (Pendiente)

### Componentes sugeridos:

1. **Registro con código de sucursal**
   - Input adicional en formulario de registro
   - Validación en tiempo real del código

2. **Mis Solicitudes (Usuario)**
   - Lista de solicitudes enviadas
   - Estado visual (pendiente/aprobada/rechazada)
   - Botón cancelar (solo pendientes)

3. **Panel Admin - Solicitudes**
   - Tabla con filtros por estado
   - Botones aprobar/rechazar
   - Modal para aprobar con datos del puesto
   - Badge con contador de pendientes

4. **Estadísticas Dashboard**
   - Cards con contadores
   - Gráfico de tendencias

---

## 🧪 Testing Rápido

```bash
# 1. Iniciar backend
cd backend
npm run start:dev

# 2. Abrir Swagger
http://localhost:3000/api

# 3. Crear solicitud (como usuario)
POST /solicitudes-sucursal
{
  "codigo_sucursal": "SUC-001",
  "mensaje_usuario": "Quiero trabajar aquí"
}

# 4. Ver solicitudes (como admin)
GET /solicitudes-sucursal/sucursal/3?estado=pendiente

# 5. Aprobar (como admin)
POST /solicitudes-sucursal/1/aprobar
{
  "cargo": "Vendedor",
  "salario": 1500
}
```

---

## 📝 Próximos Pasos

1. ✅ **Backend completado** (10 endpoints funcionando)
2. 🔄 **Frontend pendiente** (componentes Angular)
3. 🔄 **Testing E2E** (Postman collection)
4. 🔄 **Notificaciones** (Email cuando solicitud es aprobada/rechazada)
5. 🔄 **Dashboard de métricas** (Gráficos de solicitudes por mes)

---

## 🚀 Estado: LISTO PARA USAR

El backend está completamente funcional y listo para ser consumido desde el frontend.

**Documentación completa:** `backend/src/solicitudes-sucursal/README.md`
