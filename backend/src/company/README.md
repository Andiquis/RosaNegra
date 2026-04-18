# 🏢 Módulo de Autenticación de Sucursales/Empresas

## 📋 Análisis de la Tabla `t_sucursales`

### Estructura Principal

```sql
CREATE TABLE t_sucursales (
    id_sucursal BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_empresa BIGINT NOT NULL,
    codigo_sucursal VARCHAR(20) UNIQUE NOT NULL,  -- Identificador único
    nombre_sucursal VARCHAR(150) NOT NULL,

    -- Credenciales independientes
    password_sucursal VARCHAR(255) NOT NULL,      -- Password hasheado
    primer_cambio_password BOOLEAN DEFAULT TRUE,

    -- Estado
    estado_sucursal ENUM('activa','inactiva','bloqueada') DEFAULT 'activa',
    es_matriz BOOLEAN DEFAULT FALSE,

    -- Relación con empresa
    FOREIGN KEY (id_empresa) REFERENCES t_empresas(id_empresa)
)
```

### Características Clave

1. **Autenticación Independiente**: Cada sucursal tiene su propia contraseña
2. **Código Único**: `codigo_sucursal` es el identificador para login
3. **Estados**: Controla si una sucursal puede iniciar sesión
4. **Vinculación**: Cada sucursal pertenece a una empresa

---

## 🎯 Implementación Backend

### Endpoints Implementados

#### 1. `POST /api/v1/branch-auth/login`

**Login de Sucursal**

```typescript
// Request
{
  "codigoSucursal": "SUC001",
  "password": "SecurePass123!"
}

// Response
{
  "branchAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "branchRefreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "branch": {
    "id": "1",
    "codigoSucursal": "SUC001",
    "nombreSucursal": "Sucursal Lima Centro",
    "emailSucursal": "lima@empresa.com",
    "estadoSucursal": "activa",
    "esMatriz": true,
    "primerCambioPassword": false,
    "empresa": {
      "id": "1",
      "nombreEmpresa": "Restaurante El Buen Sabor",
      "rucEmpresa": "20123456789"
    }
  },
  "message": "Inicio de sesión exitoso"
}
```

**Validaciones:**

- ✅ Código de sucursal existe
- ✅ Password coincide (bcrypt)
- ✅ Sucursal está activa (no bloqueada/inactiva)
- ✅ Empresa está aprobada

**Rate Limiting:** 5 intentos por minuto

---

#### 2. `POST /api/v1/branch-auth/refresh`

**Renovar Token**

```typescript
// Request
{
  "branchRefreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

// Response
{
  "branchAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Token renovado exitosamente"
}
```

---

#### 3. `GET /api/v1/branch-auth/profile`

**Obtener Perfil de Sucursal** (Requiere autenticación)

```typescript
// Headers
Authorization: Bearer <branchAccessToken>

// Response
{
  "message": "Perfil de sucursal obtenido exitosamente",
  "branch": {
    "id": "1",
    "codigoSucursal": "SUC001",
    "nombreSucursal": "Sucursal Lima Centro",
    "emailSucursal": "lima@empresa.com",
    "estadoSucursal": "activa",
    "esMatriz": true,
    "idEmpresa": "1"
  }
}
```

---

#### 4. `POST /api/v1/branch-auth/logout`

**Cerrar Sesión** (Requiere autenticación)

```typescript
// Headers
Authorization: Bearer <branchAccessToken>

// Response
{
  "message": "Sesión cerrada exitosamente"
}
```

---

## 🔐 Sistema de Tokens

### Diferenciación de Tokens

Los tokens de sucursales son completamente independientes de los tokens de usuarios:

#### Token Payload para Sucursales

```typescript
{
  "sub": "1",                    // ID de la sucursal
  "codigoSucursal": "SUC001",    // Código único
  "idEmpresa": "1",              // ID de la empresa
  "type": "branch",              // ⚠️ IMPORTANTE: Identifica el tipo de token
  "iat": 1234567890,
-- ==========================================
-- 6. SUCURSALES
-- ==========================================
CREATE TABLE IF NOT EXISTS t_sucursales (
    id_sucursal BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_empresa BIGINT NOT NULL,
    codigo_sucursal VARCHAR(20) UNIQUE NOT NULL,
    nombre_sucursal VARCHAR(150) NOT NULL,
    direccion_sucursal TEXT,
    telefono_sucursal VARCHAR(20),
    email_sucursal VARCHAR(255),
    ciudad_sucursal VARCHAR(100),
    departamento_sucursal VARCHAR(100),
    pais_sucursal VARCHAR(100) DEFAULT 'Perú',
    latitud DECIMAL(10, 8) DEFAULT NULL,
    longitud DECIMAL(11, 8) DEFAULT NULL,

    -- Credenciales independientes
    password_sucursal VARCHAR(255) NOT NULL,
    primer_cambio_password BOOLEAN DEFAULT TRUE,

    -- Estado y auditoría
    estado_sucursal ENUM('activa','inactiva','bloqueada') DEFAULT 'activa',
    es_matriz BOOLEAN DEFAULT FALSE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_por BIGINT DEFAULT NULL,

    CONSTRAINT fk_sucursal_empresa FOREIGN KEY (id_empresa) REFERENCES t_empresas(id_empresa) ON DELETE CASCADE,
    CONSTRAINT fk_sucursal_creador FOREIGN KEY (creado_por) REFERENCES t_usuarios(id_usuario) ON DELETE SET NULL,

    INDEX idx_id_empresa (id_empresa),
    INDEX idx_codigo_sucursal (codigo_sucursal),
    INDEX idx_estado_sucursal (estado_sucursal),
    INDEX idx_ciudad_depto (ciudad_sucursal, departamento_sucursal),
    INDEX idx_empresa_estado (id_empresa, estado_sucursal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Sucursales de cada empresa con credenciales propias';
  "exp": 1234567890
}
```

#### Token Payload para Usuarios

```typescript
{
  "sub": "1",                    // ID del usuario
  "email": "user@example.com",
  "tipo_usuario": "admin",
  "type": "user",                // Tipo diferente
  "iat": 1234567890,
  "exp": 1234567890
}
```

### Estrategia de Seguridad

1. **Validación de Tipo**: La estrategia JWT verifica `payload.type === 'branch'`
2. **Tokens Separados**: `branchAccessToken` vs `accessToken`
3. **Storage Separado**: Frontend usa claves diferentes en localStorage
4. **Guards Independientes**: `BranchJwtAuthGuard` vs `JwtAuthGuard`

---

## 📁 Estructura de Archivos

```
backend/src/branch/
├── dto/
│   ├── branch-login.dto.ts              # DTO para login
│   ├── branch-login-response.dto.ts     # DTO para respuesta
│   └── branch-refresh-token.dto.ts      # DTO para refresh
├── entities/
│   └── branch.entity.ts                 # Entidad TypeORM
├── guards/
│   ├── branch-jwt.strategy.ts           # Estrategia Passport JWT
│   └── branch-jwt-auth.guard.ts         # Guard de autenticación
├── decorators/
│   └── current-branch.decorator.ts      # Decorador @CurrentBranch()
├── branch.controller.ts                 # Controlador con endpoints
├── branch.service.ts                    # Lógica de negocio
└── branch.module.ts                     # Módulo NestJS
```

---

## 🎨 Frontend (Próximos Pasos)

### Componente de Login de Empresa

```typescript
// branch-login.component.ts
interface BranchLoginForm {
  codigoSucursal: string;
  password: string;
}

interface BranchSession {
  branch: BranchData;
  branchAccessToken: string;
  branchRefreshToken: string;
  isBranchAuthenticated: boolean;
}
```

### Storage Keys (Separados de usuarios)

```typescript
const BRANCH_STORAGE_KEYS = {
  ACCESS_TOKEN: 'branchAccessToken',
  REFRESH_TOKEN: 'branchRefreshToken',
  BRANCH_DATA: 'branchData',
};

const USER_STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken', // ⚠️ Diferente
  REFRESH_TOKEN: 'refreshToken',
  USER_DATA: 'user',
};
```

### AuthService Separado

```typescript
// branch-auth.service.ts
@Injectable()
export class BranchAuthService {
  private readonly API_URL = '/api/v1/branch-auth';

  loginBranch(credentials: BranchLoginDto): Observable<BranchLoginResponse> {
    return this.http.post(`${this.API_URL}/login`, credentials);
  }

  // ... otros métodos
}
```

### Guard para Rutas de Branch

```typescript
// branch-auth.guard.ts
@Injectable()
export class BranchAuthGuard implements CanActivate {
  canActivate(): boolean {
    const branchToken = localStorage.getItem('branchAccessToken');
    return !!branchToken && this.validateBranchToken(branchToken);
  }
}
```

---

## 🔄 Flujo Completo

### 1. Usuario Selecciona "Empresa" en Prelogin

```
Frontend: /prelogin
  └─> Click en "Empresa"
      └─> Navega a /branch-login
```

### 2. Login de Sucursal

```
Frontend: /branch-login
  └─> Ingresa codigo_sucursal + password
      └─> POST /api/v1/branch-auth/login
          └─> Backend valida:
              ├─ Sucursal existe
              ├─ Password correcto
              ├─ Estado activo
              └─ Empresa aprobada
          └─> Retorna branchAccessToken + branchRefreshToken
              └─> Frontend guarda en localStorage:
                  ├─ branchAccessToken
                  ├─ branchRefreshToken
                  └─ branchData
              └─> Navega a /branch/dashboard
```

### 3. Uso de API Protegida

```
Frontend: /branch/dashboard
  └─> Llama a endpoints protegidos
      └─> Interceptor agrega:
          Authorization: Bearer <branchAccessToken>
      └─> Backend valida con BranchJwtAuthGuard
          └─> Verifica payload.type === 'branch'
          └─> Retorna datos específicos de sucursal
```

### 4. Token Expirado

```
Backend retorna 401
  └─> Frontend intercepta error
      └─> POST /api/v1/branch-auth/refresh
          └─> Envía branchRefreshToken
              └─> Recibe nuevo branchAccessToken
                  └─> Reintenta request original
```

---

## ⚠️ Consideraciones Importantes

### Seguridad

1. **Passwords Hasheados**: Usar bcrypt para `password_sucursal`
2. **Tokens Separados**: No mezclar tokens de usuarios y sucursales
3. **Validación de Estado**: Siempre verificar estado activo
4. **Rate Limiting**: Protección contra brute force

### Base de Datos

1. **Índices**: Ya optimizados en la tabla
2. **Foreign Keys**: Cascade delete con empresa
3. **Unique Constraint**: `codigo_sucursal` debe ser único

### Frontend

1. **Storage Separado**: Usar claves diferentes para evitar conflictos
2. **Guards Independientes**: No usar UserAuthGuard para branch
3. **Interceptor Inteligente**: Detectar tipo de token según ruta
4. **Logout Completo**: Limpiar SOLO datos de branch, no de user

---

## 📊 Variables de Sesión

### Sesión de Usuario

```typescript
{
  user: UserData,
  accessToken: string,
  refreshToken: string,
  isAuthenticated: boolean
}
```

### Sesión de Sucursal

```typescript
{
  branch: BranchData,
  branchAccessToken: string,
  branchRefreshToken: string,
  isBranchAuthenticated: boolean
}
```

**⚠️ NUNCA mezclar estas variables en el mismo contexto**

---

## 📝 Swagger Documentation

La documentación está disponible en:

```
http://localhost:3000/api/docs
```

Sección: **🏢 Branch Authentication**

Incluye:

- Schemas de DTOs
- Ejemplos de request/response
- Códigos de error
- Rate limits
- Bearer auth específico para branches

---

## ✅ Checklist de Implementación

### Backend ✅

- [x] Entidad Branch
- [x] DTOs de login y respuesta
- [x] BranchService con login y refresh
- [x] BranchController con endpoints
- [x] BranchJwtStrategy para validación
- [x] BranchJwtAuthGuard
- [x] CurrentBranch decorator
- [x] Módulo registrado en AppModule
- [x] Swagger documentation

### Frontend ⏳

- [ ] Componente branch-login
- [ ] BranchAuthService
- [ ] BranchAuthGuard
- [ ] Branch interceptor
- [ ] Storage management separado
- [ ] Dashboard de sucursal
- [ ] Actualizar prelogin para redirigir a /branch-login

### Testing ⏳

- [ ] Unit tests para BranchService
- [ ] E2E tests para endpoints
- [ ] Tests de seguridad (token mixing)
- [ ] Tests de rate limiting

---

## 🚀 Próximos Pasos

1. **Frontend**: Crear componente de login de empresa
2. **Dashboard**: Panel de control para sucursal
3. **Gestión**: CRUD de datos de sucursal
4. **Reportes**: Estadísticas específicas de sucursal
5. **Personal**: Vincular empleados a sucursal
6. **Asistencias**: Registro de asistencias por sucursal

---

**Documentación generada el:** 2025-11-27
**Versión del módulo:** 1.0.0
**Autor:** Sistema RosaNegra
