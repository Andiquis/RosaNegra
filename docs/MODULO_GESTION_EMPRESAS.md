# Módulo de Gestión de Empresas y Sucursales

## 📋 Descripción General

Módulo unificado para la gestión completa de empresas y sus sucursales, implementado como parte del panel de administración de XQ Asis. Reemplaza las opciones separadas de "Empresas" y "Sucursales" por una interfaz integrada con navegación por pestañas.

## 🎯 Características Principales

### 1. Gestión de Empresas

- ✅ Listado completo de empresas con filtro por estado
- ✅ Creación de nuevas empresas con validación de RUC (11 dígitos)
- ✅ Edición de información de empresas existentes
- ✅ Aprobación/Rechazo de solicitudes de empresas pendientes
- ✅ Eliminación lógica (soft delete) con validación de sucursales activas
- ✅ Visualización de sucursales asociadas desde el listado

### 2. Gestión de Sucursales

- ✅ Listado de sucursales con filtro por empresa
- ✅ Creación de sucursales con contraseña de acceso
- ✅ Validación de empresa aprobada antes de crear sucursal
- ✅ Edición de información de sucursales
- ✅ Identificación de sucursal matriz con badge especial
- ✅ Eliminación lógica (soft delete)

### 3. Estadísticas

- ✅ Total de empresas registradas
- ✅ Empresas pendientes de aprobación
- ✅ Empresas aprobadas
- ✅ Empresas rechazadas
- ✅ Total de sucursales registradas
- ✅ Sucursales activas

## 🏗️ Arquitectura del Proyecto

### Backend (NestJS + TypeORM)

#### DTOs (Data Transfer Objects)

```
backend/src/admin/dto/
├── create-empresa.dto.ts      # Validación para crear empresas
├── update-empresa.dto.ts      # Validación para actualizar empresas
├── create-sucursal.dto.ts     # Validación para crear sucursales
└── update-sucursal.dto.ts     # Validación para actualizar sucursales
```

**Validaciones Implementadas:**

- `nombre_empresa`: 3-200 caracteres (requerido)
- `ruc_empresa`: Exactamente 11 dígitos numéricos
- `email_empresa`: Formato de email válido
- `codigo_sucursal`: 3-20 caracteres (requerido para sucursales)
- `password_sucursal`: Mínimo 8 caracteres (requerido para nuevas sucursales)

#### Entidades

```
backend/src/admin/entities/
├── empresa.entity.ts          # Mapeo tabla t_empresas
└── sucursal.entity.ts         # Mapeo tabla t_sucursales
```

**Relaciones:**

- Empresa → Usuario (ManyToOne): Creador de la empresa
- Empresa → Sucursales (OneToMany): Sucursales de la empresa
- Sucursal → Empresa (ManyToOne): Empresa propietaria
- Sucursal → Usuario (ManyToOne): Creador de la sucursal

#### Servicio

```
backend/src/admin/company-admin.service.ts (470+ líneas)
```

**Métodos de Empresas:**

- `createEmpresa(dto, id_usuario)`: Crea empresa con estado PENDIENTE
- `findAllEmpresas()`: Lista todas las empresas con relaciones
- `findEmpresasByEstado(estado)`: Filtra empresas por estado
- `findEmpresaById(id)`: Obtiene empresa específica
- `updateEmpresa(id, dto)`: Actualiza información de empresa
- `aprobarEmpresa(id)`: Cambia estado a APROBADA y registra fecha
- `rechazarEmpresa(id)`: Cambia estado a RECHAZADA
- `deleteEmpresa(id)`: Eliminación lógica (estado → INACTIVA)

**Métodos de Sucursales:**

- `createSucursal(dto)`: Crea sucursal con contraseña hasheada
- `findAllSucursales()`: Lista todas las sucursales
- `findSucursalesByEmpresa(id_empresa)`: Filtra por empresa
- `findSucursalById(id)`: Obtiene sucursal específica
- `updateSucursal(id, dto)`: Actualiza información
- `deleteSucursal(id)`: Eliminación lógica (estado → INACTIVA)

**Métodos de Estadísticas:**

- `getEstadisticas()`: Devuelve contadores de empresas y sucursales

**Lógica de Negocio:**

- ✅ Validación de RUC único en creación y actualización
- ✅ Hash de contraseñas con bcrypt (10 salt rounds)
- ✅ Validación de empresa aprobada antes de crear sucursal
- ✅ Validación de no tener sucursales activas antes de eliminar empresa
- ✅ Validación de código de sucursal único

#### Controlador

```
backend/src/admin/company-admin.controller.ts (300+ líneas)
```

**Configuración:**

- `@ApiTags('Company Admin')` ← **Tag de Swagger solicitado**
- `@Controller('api/v1/admin/company-management')`
- `@UseGuards(JwtAuthGuard, RolesGuard)`
- `@Roles('admin', 'superadmin')`

**Endpoints (13 en total):**

**Empresas:**

- `POST /empresas` - Crear empresa
- `GET /empresas?estado=` - Listar empresas (opcional: filtrar por estado)
- `GET /empresas/:id` - Obtener empresa por ID
- `PATCH /empresas/:id` - Actualizar empresa
- `PATCH /empresas/:id/aprobar` - Aprobar empresa
- `PATCH /empresas/:id/rechazar` - Rechazar empresa
- `DELETE /empresas/:id` - Eliminar empresa
- `GET /empresas/:id/sucursales` - Obtener sucursales de una empresa

**Sucursales:**

- `POST /sucursales` - Crear sucursal
- `GET /sucursales?id_empresa=` - Listar sucursales (opcional: filtrar por empresa)
- `GET /sucursales/:id` - Obtener sucursal por ID
- `PATCH /sucursales/:id` - Actualizar sucursal
- `DELETE /sucursales/:id` - Eliminar sucursal

**Estadísticas:**

- `GET /estadisticas` - Obtener estadísticas

### Frontend (Angular Standalone)

#### Servicio HTTP

```
frontend/src/app/core/services/company-management.service.ts
```

**Interfaces:**

```typescript
interface Empresa {
  id_empresa: number
  nombre_empresa: string
  ruc_empresa?: string
  razon_social?: string
  telefono_empresa?: string
  email_empresa?: string
  direccion_empresa?: string
  rubro_empresa?: string
  estado_empresa: EstadoEmpresa
  fecha_registro: Date
  fecha_aprobacion?: Date
  logo_url?: string
  sitio_web?: string
}

interface Sucursal {
  id_sucursal: number
  id_empresa: number
  codigo_sucursal: string
  nombre_sucursal: string
  direccion_sucursal?: string
  telefono_sucursal?: string
  email_sucursal?: string
  ciudad_sucursal?: string
  departamento_sucursal?: string
  pais_sucursal?: string
  es_matriz: boolean
  estado_sucursal: EstadoSucursal
  fecha_creacion: Date
  empresa?: Empresa
}

interface Estadisticas {
  empresas: {
    total: number
    pendientes: number
    aprobadas: number
    rechazadas: number
  }
  sucursales: {
    total: number
    activas: number
  }
}
```

**Enums:**

```typescript
enum EstadoEmpresa {
  PENDIENTE = 'pendiente',
  APROBADA = 'aprobada',
  RECHAZADA = 'rechazada',
  INACTIVA = 'inactiva',
  SUSPENDIDA = 'suspendida',
}

enum EstadoSucursal {
  ACTIVA = 'activa',
  INACTIVA = 'inactiva',
  BLOQUEADA = 'bloqueada',
}
```

#### Componente Principal

```
frontend/src/app/features/admin/company-management/
├── company-management.component.ts       # Lógica (320 líneas)
├── company-management.component.html     # Template (500+ líneas)
└── company-management.component.scss     # Estilos (700+ líneas)
```

**Configuración del Componente:**

```typescript
@Component({
  selector: 'app-company-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './company-management.component.html',
  styleUrls: ['./company-management.component.scss']
})
```

**Estado del Componente:**

- `activeTab`: 'empresas' | 'sucursales' | 'estadisticas'
- `empresas`: Array de empresas cargadas
- `sucursales`: Array de sucursales cargadas
- `estadisticas`: Objeto con contadores
- `empresaForm`: Formulario para crear/editar empresa
- `sucursalForm`: Formulario para crear/editar sucursal
- `filtroEstado`: Estado seleccionado para filtrar empresas
- `selectedEmpresaId`: ID de empresa seleccionada para filtrar sucursales

**Navegación por Pestañas:**

1. **Empresas**: Gestión completa de empresas
2. **Sucursales**: Gestión completa de sucursales
3. **Estadísticas**: Dashboard con métricas clave

#### Interfaz de Usuario

**Tabla de Empresas (8 columnas):**

- ID
- Nombre (con razón social como subtítulo)
- RUC
- Rubro
- Email
- Estado (badge con colores)
- Fecha de Registro
- Acciones (ver sucursales, aprobar, rechazar, editar, eliminar)

**Tabla de Sucursales (9 columnas):**

- ID
- Código
- Nombre
- Empresa
- Ciudad/Departamento
- Teléfono
- Matriz (badge con estrella)
- Estado (badge con colores)
- Acciones (editar, eliminar)

**Modal de Empresa (8 campos):**

- Nombre de Empresa\* (requerido)
- RUC (11 dígitos)
- Razón Social
- Teléfono
- Email
- Dirección
- Rubro
- Sitio Web

**Modal de Sucursal (10 campos):**

- Empresa\* (selector dropdown, requerido)
- Código de Sucursal\* (requerido)
- Nombre de Sucursal\* (requerido)
- Contraseña\* (solo para nuevas, requerido)
- Teléfono
- Email
- Dirección
- Ciudad
- Departamento
- País (default: Perú)
- Es Matriz (checkbox)

**Badges de Estado:**

- Pendiente (amarillo)
- Aprobada (verde)
- Rechazada (rojo)
- Inactiva (gris)
- Suspendida (oscuro)
- Activa (verde)
- Bloqueada (rojo)

## 🎨 Diseño Visual

### Paleta de Colores

- **Primario**: #4f46e5 (Indigo) - Botones principales, enlaces activos
- **Texto Primario**: #1e293b (Gris oscuro)
- **Texto Secundario**: #64748b (Gris medio)
- **Bordes**: #e2e8f0 (Gris claro)
- **Fondo**: #ffffff (Blanco)
- **Hover**: #f8fafc (Gris muy claro)

### Iconos Font Awesome

- `fa-building-user`: Icono principal del módulo
- `fa-building`: Empresas
- `fa-store`: Sucursales
- `fa-chart-bar`: Estadísticas
- `fa-eye`: Ver sucursales
- `fa-check`: Aprobar
- `fa-times`: Rechazar
- `fa-edit`: Editar
- `fa-trash`: Eliminar
- `fa-star`: Sucursal matriz

### Responsive Design

- **Desktop** (>1024px): Tabla completa con todas las columnas
- **Tablet** (768px-1024px): Scroll horizontal en tablas, formularios en 1 columna
- **Mobile** (<768px): Layout optimizado, botones full-width

## 📊 Base de Datos

### Tabla t_empresas

```sql
CREATE TABLE t_empresas (
  id_empresa INT PRIMARY KEY AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  nombre_empresa VARCHAR(200) NOT NULL,
  ruc_empresa VARCHAR(11),
  razon_social VARCHAR(255),
  telefono_empresa VARCHAR(20),
  email_empresa VARCHAR(100),
  direccion_empresa TEXT,
  rubro_empresa VARCHAR(100),
  estado_empresa ENUM('pendiente','aprobada','rechazada','inactiva','suspendida') DEFAULT 'pendiente',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_aprobacion TIMESTAMP NULL,
  fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  logo_url VARCHAR(255),
  sitio_web VARCHAR(255),
  FOREIGN KEY (id_usuario) REFERENCES t_usuarios(id_usuario)
);
```

### Tabla t_sucursales

```sql
CREATE TABLE t_sucursales (
  id_sucursal INT PRIMARY KEY AUTO_INCREMENT,
  id_empresa INT NOT NULL,
  codigo_sucursal VARCHAR(20) UNIQUE NOT NULL,
  nombre_sucursal VARCHAR(150) NOT NULL,
  direccion_sucursal TEXT,
  telefono_sucursal VARCHAR(20),
  email_sucursal VARCHAR(100),
  ciudad_sucursal VARCHAR(100),
  departamento_sucursal VARCHAR(100),
  pais_sucursal VARCHAR(100) DEFAULT 'Perú',
  latitud DECIMAL(10,8),
  longitud DECIMAL(11,8),
  password_sucursal VARCHAR(255) NOT NULL,
  primer_cambio_password BOOLEAN DEFAULT TRUE,
  estado_sucursal ENUM('activa','inactiva','bloqueada') DEFAULT 'activa',
  es_matriz BOOLEAN DEFAULT FALSE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  creado_por INT,
  FOREIGN KEY (id_empresa) REFERENCES t_empresas(id_empresa),
  FOREIGN KEY (creado_por) REFERENCES t_usuarios(id_usuario)
);
```

## 🔐 Seguridad

### Autenticación y Autorización

- ✅ Todos los endpoints requieren JWT válido
- ✅ Solo usuarios con rol 'admin' o 'superadmin' pueden acceder
- ✅ Contraseñas de sucursales hasheadas con bcrypt (10 salt rounds)
- ✅ Validación de tokens en cada petición

### Validaciones

- ✅ RUC único en toda la base de datos
- ✅ Código de sucursal único
- ✅ Email en formato válido
- ✅ Longitud de campos controlada
- ✅ Tipos de datos validados con class-validator

## 🚀 Flujo de Uso

### Escenario 1: Crear Nueva Empresa

1. Admin navega a "Gestión de Empresas"
2. Click en "Nueva Empresa"
3. Completa formulario (nombre\*, RUC, etc.)
4. Click en "Guardar"
5. Empresa creada con estado "PENDIENTE"
6. Aparece en tabla con badge amarillo

### Escenario 2: Aprobar Empresa

1. Admin visualiza empresa con estado "pendiente"
2. Click en botón verde "Aprobar"
3. Confirma acción en diálogo
4. Estado cambia a "APROBADA"
5. Se registra fecha_aprobacion
6. Badge cambia a verde

### Escenario 3: Crear Sucursal

1. Admin aprueba empresa primero
2. Click en icono de "Ver Sucursales" en fila de empresa
3. Se cambia a pestaña "Sucursales" filtrada por esa empresa
4. Click en "Nueva Sucursal"
5. Formulario aparece con empresa pre-seleccionada
6. Completa datos (código*, nombre*, password\*)
7. Marca checkbox "Es Matriz" si aplica
8. Click en "Guardar"
9. Contraseña se hashea automáticamente
10. Sucursal creada con estado "ACTIVA"

### Escenario 4: Ver Estadísticas

1. Click en pestaña "Estadísticas"
2. Visualiza 6 tarjetas con métricas:
   - Total empresas (azul)
   - Pendientes (amarillo)
   - Aprobadas (verde)
   - Rechazadas (rojo)
   - Total sucursales (morado)
   - Activas (verde)

## 🛠️ Configuración

### Navegación en Dashboard

```html
<!-- frontend/src/app/features/admin/dashboard/dashboard.component.html -->
<a routerLink="/admin/company-management" routerLinkActive="active" class="nav-item">
  <i class="fa-solid fa-building-user"></i>
  <span>Gestión de Empresas</span>
</a>
```

### Ruta en app.routes.ts

```typescript
{
  path: 'admin/company-management',
  loadComponent: () =>
    import('./features/admin/company-management/company-management.component').then(
      (m) => m.CompanyManagementComponent
    ),
  canActivate: [AuthGuard],
}
```

### Módulo Backend (admin.module.ts)

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Usuario,
      Administrador,
      SuperAdministrador,
      Empresa, // ← Agregado
      Sucursal, // ← Agregado
    ]),
    ConfigModule,
    MailModule,
  ],
  controllers: [
    AdminController,
    CompanyAdminController, // ← Agregado
  ],
  providers: [
    AdminService,
    CompanyAdminService, // ← Agregado
  ],
  exports: [
    AdminService,
    CompanyAdminService, // ← Agregado
  ],
})
export class AdminModule {}
```

## 📝 Documentación Swagger

### Acceso

```
http://localhost:3000/api/docs
```

### Tag: Company Admin

Todos los endpoints del módulo aparecen bajo el tag "Company Admin" en Swagger UI, facilitando la exploración y prueba de la API.

**Endpoints documentados con:**

- `@ApiOperation()`: Descripción de la operación
- `@ApiResponse()`: Respuestas posibles (200, 201, 400, 404, 409)
- `@ApiParam()`: Parámetros de ruta
- `@ApiQuery()`: Parámetros de consulta
- `@ApiBody()`: Cuerpo de la petición
- `@ApiBearerAuth()`: Requiere autenticación JWT

## ✅ Testing Recomendado

### Pruebas de Integración

1. **Crear empresa** → Verificar estado PENDIENTE
2. **Aprobar empresa** → Verificar estado APROBADA y fecha_aprobacion
3. **Crear sucursal** → Verificar empresa aprobada, password hasheado
4. **Intentar crear sucursal con empresa pendiente** → Debe fallar
5. **Intentar eliminar empresa con sucursales activas** → Debe fallar
6. **Verificar RUC duplicado** → Debe fallar con error 409
7. **Verificar código sucursal duplicado** → Debe fallar con error 409
8. **Filtrar empresas por estado** → Debe devolver solo ese estado
9. **Filtrar sucursales por empresa** → Debe devolver solo de esa empresa
10. **Ver estadísticas** → Verificar contadores correctos

### Pruebas de UI

1. Navegación entre pestañas funciona correctamente
2. Modales se abren y cierran correctamente
3. Formularios validan campos requeridos
4. Badges muestran colores correctos según estado
5. Botones de acción se habilitan/deshabilitan según corresponde
6. Mensajes de éxito/error se muestran y ocultan automáticamente
7. Tablas muestran datos correctamente
8. Filtros aplican correctamente
9. Responsividad funciona en diferentes tamaños de pantalla

## 🎯 Mejoras Futuras

### Funcionalidades

- [ ] Paginación en tablas (actualmente carga todos los registros)
- [ ] Búsqueda por texto en empresas y sucursales
- [ ] Exportar a Excel/PDF
- [ ] Carga masiva de sucursales desde CSV
- [ ] Geolocali zación automática con Google Maps
- [ ] Galería de imágenes para empresas
- [ ] Historial de cambios (auditoría)
- [ ] Notificaciones por email en aprobación/rechazo

### Performance

- [ ] Lazy loading de datos
- [ ] Caché de estadísticas (refresh cada 5 minutos)
- [ ] Virtualización de tablas para grandes volúmenes
- [ ] Optimización de queries con índices

### Seguridad

- [ ] CSRF protection
- [ ] Rate limiting en endpoints de aprobación
- [ ] Audit logging de acciones críticas
- [ ] Encriptación de campos sensibles
- [ ] Políticas de contraseña para sucursales

## 👥 Roles y Permisos

### Admin

- ✅ Ver empresas y sucursales
- ✅ Crear empresas
- ✅ Editar empresas
- ✅ Aprobar/Rechazar empresas
- ✅ Eliminar empresas
- ✅ Crear sucursales
- ✅ Editar sucursales
- ✅ Eliminar sucursales
- ✅ Ver estadísticas

### SuperAdmin

- ✅ Todos los permisos de Admin
- ✅ (Futuros permisos adicionales)

## 📞 Contacto y Soporte

Para dudas o problemas con el módulo, contactar al equipo de desarrollo.

---

**Última actualización**: Noviembre 2024  
**Versión del módulo**: 1.0.0  
**Estado**: ✅ Producción
