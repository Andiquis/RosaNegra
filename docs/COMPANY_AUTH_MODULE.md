# 🏢 Sistema de Autenticación para Empresas/Sucursales

## 📋 Descripción General

Se ha implementado un módulo completo de autenticación para empresas/sucursales, completamente separado del sistema de autenticación de usuarios. Este módulo permite a las sucursales de empresas iniciar sesión y gestionar su panel de control.

## 🎯 Características Principales

### Backend (NestJS)

- ✅ Módulo `CompanyModule` completamente separado
- ✅ Autenticación JWT con tokens específicos para empresas
- ✅ Endpoints RESTful protegidos
- ✅ Validaciones con DTOs
- ✅ Guards y Strategy de Passport JWT
- ✅ Integración con base de datos (tabla `t_sucursales`)
- ✅ Refresh token para renovación automática
- ✅ Documentación Swagger completa

### Frontend (Angular)

- ✅ Servicio `CompanyAuthService` independiente
- ✅ Componente de login específico para empresas
- ✅ Dashboard de empresa con información de la sucursal
- ✅ Guards para protección de rutas
- ✅ Interceptor HTTP para tokens automáticos
- ✅ Variables de sesión separadas (localStorage)
- ✅ Diseño responsive y moderno

## 📁 Estructura de Archivos

### Backend

```
backend/src/company/
├── company.controller.ts        # Endpoints REST
├── company.service.ts           # Lógica de negocio
├── company.module.ts            # Configuración del módulo
├── entities/
│   └── company.entity.ts       # Entidad TypeORM (t_sucursales)
├── dto/
│   ├── company-login.dto.ts
│   ├── company-login-response.dto.ts
│   └── company-refresh-token.dto.ts
├── guards/
│   ├── company-jwt-auth.guard.ts
│   └── company-jwt.strategy.ts
├── decorators/
│   └── current-company.decorator.ts
├── enums/
│   └── company-status.enum.ts
└── interfaces/
    └── jwt-payload.interface.ts
```

### Frontend

```
frontend/src/app/
├── core/
│   ├── services/
│   │   └── company-auth.service.ts    # Servicio de autenticación
│   ├── guards/
│   │   └── company-auth.guard.ts      # Guards de protección
│   └── interceptors/
│       └── company-auth.interceptor.ts # Interceptor HTTP
└── features/
    └── company-auth/
        ├── company-login/              # Componente de login
        │   ├── company-login.component.ts
        │   ├── company-login.component.html
        │   └── company-login.component.scss
        └── company-dashboard/          # Dashboard de empresa
            ├── company-dashboard.component.ts
            ├── company-dashboard.component.html
            └── company-dashboard.component.scss
```

## 🔑 Variables de Sesión

El sistema utiliza claves de localStorage completamente separadas:

### Para Empresas

```typescript
companyAccessToken // Token JWT de acceso para empresas
companyRefreshToken // Token de refresco para empresas
companyProfile // Perfil de la sucursal
```

### Para Usuarios (Sistema existente)

```typescript
access_token // Token de usuarios normales
refresh_token // Token de refresco de usuarios
user // Perfil de usuario
```

## 🌐 Endpoints API

### Base URL: `http://localhost:3000/api/v1/company-auth`

| Método | Endpoint   | Descripción               | Auth Required |
| ------ | ---------- | ------------------------- | ------------- |
| POST   | `/login`   | Login de empresa          | ❌            |
| POST   | `/refresh` | Renovar access token      | ❌            |
| GET    | `/profile` | Obtener perfil de empresa | ✅            |
| POST   | `/logout`  | Cerrar sesión             | ✅            |

### Ejemplo de Request - Login

```bash
POST http://localhost:3000/api/v1/company-auth/login
Content-Type: application/json

{
  "codigoSucursal": "SUC001",
  "password": "password123"
}
```

### Ejemplo de Response - Login

```json
{
  "companyAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "companyRefreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "company": {
    "id": 1,
    "codigoSucursal": "SUC001",
    "nombreSucursal": "Sucursal Centro",
    "emailSucursal": "centro@rosanegra.com",
    "estadoSucursal": "activa",
    "esMatriz": true,
    "idEmpresa": 1
  },
  "message": "Login exitoso"
}
```

## 🚀 Guía de Implementación

### 1. Preparar Base de Datos

#### a) Generar Hash de Password

```bash
cd /home/andi/vXcode/RosaNegra/backend
node generate-password-hash.js
```

Esto generará hashes como:

```
Password: password123
Hash: $2b$10$abcd...xyz123
```

#### b) Insertar Datos de Prueba

```sql
-- Copiar el hash generado y reemplazar en el siguiente SQL
INSERT INTO t_sucursales (
    codigo_sucursal,
    nombre_sucursal,
    email_sucursal,
    password_sucursal,
    direccion,
    telefono,
    estado_sucursal,
    es_matriz,
    id_empresa
) VALUES (
    'SUC001',
    'Sucursal Centro',
    'centro@rosanegra.com',
    '$2b$10$TU_HASH_AQUI',  -- ⚠️ Reemplazar con el hash generado
    'Av. Principal 123',
    '987654321',
    'activa',
    TRUE,
    1  -- ⚠️ ID de empresa existente
);
```

O usar el script completo:

```bash
mysql -u root -p rosanegra < /home/andi/vXcode/RosaNegra/db/test_data_company_login.sql
```

### 2. Iniciar Backend

```bash
cd /home/andi/vXcode/RosaNegra/backend
npm run start:dev
```

Verificar que el servidor esté corriendo en: `http://localhost:3000`

### 3. Iniciar Frontend

```bash
cd /home/andi/vXcode/RosaNegra/frontend
npm start
# o
ng serve
```

El frontend estará disponible en: `http://localhost:4200`

### 4. Probar el Flujo Completo

#### Paso 1: Acceder al Prelogin

```
http://localhost:4200/prelogin
```

#### Paso 2: Hacer clic en "Empresa"

Esto redirigirá automáticamente a: `http://localhost:4200/company-login`

#### Paso 3: Ingresar Credenciales

```
Código de Sucursal: SUC001
Contraseña: password123
```

#### Paso 4: Ver Dashboard

Después del login exitoso, serás redirigido a: `http://localhost:4200/company-dashboard`

## 🧪 Testing

### Testing Manual del Backend

#### 1. Test de Login

```bash
curl -X POST http://localhost:3000/api/v1/company-auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "codigoSucursal": "SUC001",
    "password": "password123"
  }'
```

#### 2. Test de Profile (con token)

```bash
# Reemplazar <TOKEN> con el companyAccessToken obtenido del login
curl -X GET http://localhost:3000/api/v1/company-auth/profile \
  -H "Authorization: Bearer <TOKEN>"
```

#### 3. Test de Refresh Token

```bash
curl -X POST http://localhost:3000/api/v1/company-auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "companyRefreshToken": "<REFRESH_TOKEN>"
  }'
```

#### 4. Test de Logout

```bash
curl -X POST http://localhost:3000/api/v1/company-auth/logout \
  -H "Authorization: Bearer <TOKEN>"
```

### Testing con Swagger

1. Abrir: `http://localhost:3000/api`
2. Buscar la sección: `🏢 Company Authentication`
3. Probar cada endpoint directamente desde la interfaz

## 🔐 Seguridad

### Tokens JWT Separados

- Los tokens de empresa tienen `type: 'company'` en el payload
- Los tokens de usuario tienen `type: 'usuario'` (o admin/superadmin)
- El sistema valida el tipo de token en cada request

### Validaciones

- ✅ Contraseña hasheada con bcrypt (10 rounds)
- ✅ Código de sucursal único
- ✅ Estado de sucursal verificado (activa/inactiva)
- ✅ Refresh token para renovación segura
- ✅ Guards en rutas protegidas

### LocalStorage

```typescript
// Empresa
companyAccessToken → Token JWT de empresa
companyRefreshToken → Refresh token de empresa
companyProfile → Datos de la sucursal

// Usuario (no se mezclan)
access_token → Token JWT de usuario
refresh_token → Refresh token de usuario
user → Datos del usuario
```

## 📊 Diagrama de Flujo

```
┌─────────────┐
│  Prelogin   │
│   Screen    │
└──────┬──────┘
       │
       │ Click "Empresa"
       ↓
┌─────────────────┐
│  Company Login  │
│     Screen      │
└──────┬──────────┘
       │
       │ POST /company-auth/login
       │ {codigoSucursal, password}
       ↓
┌─────────────────────────┐
│  Backend Validation     │
│  - Verify credentials   │
│  - Check status         │
│  - Generate JWT tokens  │
└──────┬──────────────────┘
       │
       │ Return tokens + company profile
       ↓
┌──────────────────────┐
│  Frontend Storage    │
│  - companyAccessToken │
│  - companyRefreshToken│
│  - companyProfile    │
└──────┬───────────────┘
       │
       │ Navigate to /company-dashboard
       ↓
┌────────────────────┐
│ Company Dashboard  │
│ - Show company info│
│ - Protected route  │
│ - Auto token inject│
└────────────────────┘
```

## 🎨 Capturas de Pantalla

### Prelogin con botón de Empresa

- Card azul con ícono de edificio
- Descripción: "Gestiona tu restobar..."
- Click redirige a `/company-login`

### Company Login Screen

- Logo de XQ Asis
- Campo: Código de Sucursal
- Campo: Contraseña (con toggle show/hide)
- Botón: Iniciar Sesión
- Gradiente morado/rosa

### Company Dashboard

- Header con logo y nombre de sucursal
- Tarjeta de bienvenida
- Información de la sucursal
- Accesos rápidos (próximamente)
- Estadísticas (0 por ahora)
- Botón de cerrar sesión

## 🔧 Troubleshooting

### Error: "Código de sucursal o contraseña incorrectos"

- ✅ Verificar que el código de sucursal existe en la BD
- ✅ Verificar que el password hasheado es correcto
- ✅ Verificar que la sucursal está activa

### Error: "No se puede conectar con el servidor"

- ✅ Verificar que el backend esté corriendo en puerto 3000
- ✅ Verificar que no haya CORS errors
- ✅ Revisar la consola del navegador

### Token expirado

- ✅ El sistema automáticamente intenta refrescar el token
- ✅ Si falla el refresh, redirige al login
- ✅ Los access tokens duran 15 minutos
- ✅ Los refresh tokens duran 7 días

### La sesión se pierde al recargar

- ✅ Verificar que el localStorage tenga los tokens
- ✅ Abrir DevTools → Application → Local Storage
- ✅ Buscar: `companyAccessToken`, `companyRefreshToken`, `companyProfile`

## 📝 Próximas Mejoras

### Backend

- [ ] Agregar endpoint para cambio de contraseña
- [ ] Implementar primer cambio de password obligatorio
- [ ] Logs de auditoría de accesos
- [ ] Rate limiting por IP
- [ ] Blacklist de refresh tokens en logout

### Frontend

- [ ] Módulo de gestión de empleados
- [ ] Módulo de horarios y asistencias
- [ ] Dashboard con gráficas reales
- [ ] Reportes descargables
- [ ] Configuración de sucursal
- [ ] Multi-idioma (español/inglés)
- [ ] Modo oscuro

## 👥 Roles y Permisos (Futuro)

```
┌─────────────────────┐
│   Sucursal Matriz   │  → Puede gestionar todas las sucursales
└─────────────────────┘
          │
          ├─────┐
          ↓     ↓
    ┌──────────┐  ┌──────────┐
    │ Sucursal │  │ Sucursal │  → Solo ven su información
    │    1     │  │    2     │
    └──────────┘  └──────────┘
```

## 📞 Soporte

Para reportar problemas o sugerencias:

- 📧 Email: soporte@rosanegra.com
- 💬 Slack: #rosa-negra-dev
- 🐛 GitHub Issues: [Crear Issue]

---

**Última actualización**: 27 de noviembre de 2025
**Versión del módulo**: 1.0.0
**Estado**: ✅ Producción Ready
