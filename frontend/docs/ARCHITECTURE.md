# 🏗️ Arquitectura del Proyecto Angular - RosaNegra

## 📊 Diagrama de Arquitectura General

```
┌─────────────────────────────────────────────────────────────────┐
│                         APLICACIÓN ANGULAR                       │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                        APP MODULE                           │ │
│  │                                                             │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │ │
│  │  │ Core Module  │  │Shared Module │  │   Features   │    │ │
│  │  │              │  │              │  │   (Lazy)     │    │ │
│  │  │ • Services   │  │ • Components │  │              │    │ │
│  │  │ • Guards     │  │ • Directives │  │ • Home       │    │ │
│  │  │ • Intercep.  │  │ • Pipes      │  │ • Auth       │    │ │
│  │  │ • Models     │  │              │  │ • Dashboard  │    │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                        ROUTER                               │ │
│  │                   (Lazy Loading)                            │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓↑
                    ┌──────────────────┐
                    │ HTTP Interceptors │
                    │ • Auth           │
                    │ • Error Handler  │
                    └──────────────────┘
                              ↓↑
                    ┌──────────────────┐
                    │   HTTP CLIENT    │
                    └──────────────────┘
                              ↓↑
                    ┌──────────────────┐
                    │   BACKEND API    │
                    └──────────────────┘
```

## 🎯 Flujo de Datos

### 1. Autenticación

```
Usuario → LoginComponent → AuthService → HTTP → Backend
                                ↓
                          LocalStorage
                                ↓
                        CurrentUser Observable
                                ↓
                          Navbar/Guards
```

### 2. Peticiones HTTP Protegidas

```
Componente → Servicio → ApiService → AuthInterceptor
                                          ↓
                                    Añade Token JWT
                                          ↓
                                    HTTP Request
                                          ↓
                                       Backend
                                          ↓
                                      Response
                                          ↓
                                   ErrorInterceptor
                                          ↓
                                  Maneja Errores
                                          ↓
                                     Componente
```

## 📦 Estructura de Módulos

### Core Module (Singleton)

```
CoreModule
├── Services
│   ├── AuthService          # Gestión de autenticación
│   │   ├── login()
│   │   ├── logout()
│   │   ├── isAuthenticated()
│   │   └── currentUser$
│   │
│   └── ApiService          # Cliente HTTP centralizado
│       ├── get<T>()
│       ├── post<T>()
│       ├── put<T>()
│       └── delete<T>()
│
├── Guards
│   └── AuthGuard           # Protección de rutas
│       └── canActivate()
│
├── Interceptors
│   ├── AuthInterceptor     # Añade token JWT
│   │   └── intercept()
│   │
│   └── ErrorInterceptor    # Maneja errores HTTP
│       └── intercept()
│
└── Models
    └── user.model.ts       # Interfaces de usuario
```

### Shared Module (Reutilizable)

```
SharedModule
├── Components
│   ├── NavbarComponent     # Barra de navegación
│   │   ├── Template: navbar.component.html
│   │   ├── Styles: navbar.component.scss
│   │   └── Logic: navbar.component.ts
│   │
│   └── LoadingSpinnerComponent  # Indicador de carga
│       └── Inline template/styles
│
├── Directives
│   └── HighlightDirective  # Resalta elementos
│       └── @HostListener
│
└── Pipes
    └── TruncatePipe        # Trunca texto
        └── transform()
```

### Features Modules (Lazy Loading)

```
Features
├── HomeModule
│   ├── HomeComponent
│   ├── home-routing.module
│   └── home.module
│
├── AuthModule
│   ├── LoginComponent
│   │   ├── Formulario reactivo
│   │   └── Validaciones
│   │
│   ├── RegisterComponent
│   │   ├── Formulario reactivo
│   │   └── Validación de contraseñas
│   │
│   ├── auth-routing.module
│   └── auth.module
│
└── DashboardModule (Protegido)
    ├── DashboardComponent
    ├── dashboard-routing.module
    └── dashboard.module
```

## 🔄 Ciclo de Vida de Componentes

```
Constructor
    ↓
ngOnChanges (si hay @Input)
    ↓
ngOnInit ← Aquí inicializamos datos
    ↓
ngDoCheck
    ↓
ngAfterContentInit
    ↓
ngAfterContentChecked
    ↓
ngAfterViewInit
    ↓
ngAfterViewChecked
    ↓
ngOnDestroy ← Aquí limpiamos subscripciones
```

## 🔐 Flujo de Autenticación Detallado

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUJO DE LOGIN                            │
└─────────────────────────────────────────────────────────────┘

1. Usuario ingresa credenciales en LoginComponent
   ↓
2. LoginComponent.onSubmit()
   ↓
3. AuthService.login(username, password)
   ↓
4. HTTP POST → /api/auth/login
   ↓
5. AuthInterceptor NO añade token (es login)
   ↓
6. Backend valida y retorna { user, token }
   ↓
7. ErrorInterceptor pasa la respuesta
   ↓
8. AuthService recibe respuesta
   ↓
9. Guarda en localStorage: { user, token }
   ↓
10. Actualiza BehaviorSubject: currentUserSubject.next(user)
    ↓
11. Todos los subscriptores son notificados
    ↓
12. LoginComponent navega a /dashboard
    ↓
13. Router verifica AuthGuard.canActivate()
    ↓
14. AuthGuard verifica isAuthenticated() → true
    ↓
15. Router permite acceso
    ↓
16. DashboardComponent se carga
    ↓
17. NavbarComponent recibe notificación de currentUser
    ↓
18. NavbarComponent muestra botón "Cerrar Sesión"
```

## 🛡️ Interceptores HTTP

### Orden de Ejecución

```
Request:
Component → Service → AuthInterceptor → ErrorInterceptor → HTTP

Response:
HTTP → ErrorInterceptor → AuthInterceptor → Service → Component
```

### AuthInterceptor

```typescript
Request Flow:
1. Verifica si hay usuario autenticado
2. Si existe, obtiene el token
3. Clona el request
4. Añade header: Authorization: Bearer <token>
5. Continúa con el request modificado
```

### ErrorInterceptor

```typescript
Response Flow:
1. Espera respuesta del backend
2. Si hay error:
   - Error 401: logout() y redirect a /login
   - Otros errores: console.error()
3. Retorna throwError con el error
```

## 📊 Gestión de Estado

### Patrón Utilizado: Service with Subject

```
┌──────────────────────────────────────────┐
│          AuthService                      │
│                                          │
│  ┌────────────────────────────────┐     │
│  │  BehaviorSubject<User | null>  │     │
│  │  (Estado privado)              │     │
│  └────────────────────────────────┘     │
│                 ↓                        │
│  ┌────────────────────────────────┐     │
│  │  Observable<User | null>       │     │
│  │  (Expuesto públicamente)       │     │
│  └────────────────────────────────┘     │
│                 ↓                        │
│  ┌────────────────────────────────┐     │
│  │  Componentes subscriben        │     │
│  └────────────────────────────────┘     │
└──────────────────────────────────────────┘
```

## 🎨 Flujo de Renderizado

```
1. Angular inicializa aplicación
   ↓
2. Carga AppComponent
   ↓
3. Router evalúa URL actual
   ↓
4. Router carga módulo correspondiente (lazy)
   ↓
5. Módulo carga su componente principal
   ↓
6. Componente ejecuta ngOnInit()
   ↓
7. Componente hace peticiones a servicios
   ↓
8. Servicios retornan Observables
   ↓
9. Template usa async pipe o subscribe
   ↓
10. Angular detecta cambios
    ↓
11. Angular actualiza DOM
```

## 🔀 Routing y Lazy Loading

```
app.routes.ts
├── '' → HomeModule (lazy)
├── 'auth'
│   ├── 'login' → LoginComponent
│   └── 'register' → RegisterComponent
├── 'dashboard' → DashboardModule (lazy) + AuthGuard
└── '**' → redirect to ''

Lazy Loading Process:
1. Usuario navega a /dashboard
2. Router detecta que necesita DashboardModule
3. Router verifica AuthGuard.canActivate()
4. Si está autenticado:
   - Router carga el chunk de DashboardModule
   - Router renderiza DashboardComponent
5. Si NO está autenticado:
   - Router redirige a /login
```

## 📱 Responsive Design

```
Breakpoints:
├── Mobile:  < 768px
├── Tablet:  768px - 1024px
└── Desktop: > 1024px

Media Queries en SCSS:
@media (max-width: 768px) {
  // Mobile styles
}

@media (min-width: 769px) and (max-width: 1024px) {
  // Tablet styles
}

@media (min-width: 1025px) {
  // Desktop styles
}
```

## 🔍 Change Detection

```
Change Detection Strategy:
├── Default (todos los componentes)
│   └── Verifica en cada evento/async
│
└── OnPush (para optimizar)
    └── Solo verifica cuando:
        ├── @Input cambia (referencia)
        ├── Evento del template
        └── Observable emite (async pipe)
```

## 📦 Bundle Structure

```
Build Output (dist/frontend/browser/):
├── index.html              # HTML principal
├── main.js                 # Bundle principal
├── polyfills.js           # Polyfills
├── runtime.js             # Runtime de Angular
├── styles.css             # Estilos globales
├── features-home.js       # Chunk de Home (lazy)
├── features-auth.js       # Chunk de Auth (lazy)
└── features-dashboard.js  # Chunk de Dashboard (lazy)

Optimizaciones:
├── Tree Shaking           # Elimina código no usado
├── Minification           # Minimiza código
├── Code Splitting         # Divide en chunks
└── Lazy Loading           # Carga bajo demanda
```

## 🔄 Data Flow Patterns

### Pattern 1: Container/Presentational

```
Container Component (Smart)
├── Tiene lógica de negocio
├── Hace peticiones HTTP
├── Gestiona estado
└── Pasa datos a presentational
    ↓
Presentational Component (Dumb)
├── Solo recibe @Input
├── Solo emite @Output
├── No tiene lógica de negocio
└── Puramente visual
```

### Pattern 2: Observable Stream

```
Service → Observable → Component → Async Pipe → Template

Ventajas:
├── No memory leaks
├── Auto unsubscribe
├── Código más limpio
└── Mejor performance
```

## 🎯 Mejores Prácticas Implementadas

✅ Separación de responsabilidades (Core/Shared/Features)
✅ Lazy loading de módulos
✅ Guards para protección de rutas
✅ Interceptores para manejo centralizado
✅ Tipado fuerte con TypeScript
✅ Observables y programación reactiva
✅ Componentes standalone cuando es posible
✅ SCSS con variables CSS
✅ Responsive design
✅ Documentación completa

---

Este diagrama de arquitectura te ayudará a entender cómo fluyen los datos y cómo están organizados los diferentes módulos del proyecto. 🚀
