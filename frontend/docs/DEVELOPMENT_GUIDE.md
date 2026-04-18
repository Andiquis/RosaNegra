# Guía de Desarrollo - Frontend Angular

## 📚 Índice

1. [Estructura del Proyecto](#estructura-del-proyecto)
2. [Módulos Principales](#módulos-principales)
3. [Servicios](#servicios)
4. [Guards e Interceptors](#guards-e-interceptors)
5. [Componentes](#componentes)
6. [Routing](#routing)
7. [Buenas Prácticas](#buenas-prácticas)
8. [Ejemplos de Uso](#ejemplos-de-uso)

## 📁 Estructura del Proyecto

### Core Module

El módulo Core contiene toda la lógica de negocio central que se usa en toda la aplicación:

- **Services**: Servicios singleton que se usan en toda la app
- **Guards**: Protección de rutas
- **Interceptors**: Interceptores HTTP para manejo de tokens y errores
- **Models**: Interfaces y tipos de datos

### Shared Module

Módulo que contiene componentes, directivas y pipes reutilizables:

- **Components**: Componentes UI reutilizables (Navbar, Loading, etc.)
- **Directives**: Directivas personalizadas
- **Pipes**: Pipes personalizados para transformación de datos

### Features Module

Módulos lazy-loaded organizados por característica:

- **Home**: Página de inicio
- **Auth**: Autenticación (login/registro)
- **Dashboard**: Panel de control protegido

## 🔧 Módulos Principales

### CoreModule

```typescript
// NO importar CoreModule en otros módulos, solo en AppModule
import { CoreModule } from './core/core.module';

@NgModule({
  imports: [CoreModule],
})
export class AppModule {}
```

### SharedModule

```typescript
// Importar SharedModule en cada feature module
import { SharedModule } from '@shared/shared.module';

@NgModule({
  imports: [SharedModule],
})
export class FeatureModule {}
```

## 🔐 Servicios

### AuthService

Maneja la autenticación de usuarios:

```typescript
import { AuthService } from '@core/services/auth.service';

constructor(private authService: AuthService) {}

// Login
this.authService.login(username, password).subscribe({
  next: (user) => console.log('Login exitoso', user),
  error: (error) => console.error('Error', error)
});

// Logout
this.authService.logout();

// Verificar autenticación
const isAuth = this.authService.isAuthenticated();

// Obtener usuario actual
this.authService.currentUser.subscribe(user => {
  console.log('Usuario actual:', user);
});
```

### ApiService

Servicio centralizado para llamadas HTTP:

```typescript
import { ApiService } from '@core/services/api.service';

constructor(private api: ApiService) {}

// GET
this.api.get<User[]>('/users').subscribe(users => {
  console.log(users);
});

// POST
this.api.post<User>('/users', userData).subscribe(user => {
  console.log('Usuario creado', user);
});

// PUT
this.api.put<User>('/users/1', userData).subscribe(user => {
  console.log('Usuario actualizado', user);
});

// DELETE
this.api.delete('/users/1').subscribe(() => {
  console.log('Usuario eliminado');
});
```

## 🛡️ Guards e Interceptors

### AuthGuard

Protege rutas que requieren autenticación:

```typescript
const routes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
  },
];
```

### AuthInterceptor

Añade automáticamente el token de autorización a las peticiones HTTP.

### ErrorInterceptor

Maneja errores HTTP globalmente, especialmente errores 401 (no autorizado).

## 🎨 Componentes

### Crear un nuevo componente

```bash
# Generar componente en shared
ng generate component shared/components/mi-componente

# Generar componente en feature
ng generate component features/mi-feature/mi-componente
```

### Usar componentes compartidos

```html
<!-- Navbar -->
<app-navbar></app-navbar>

<!-- Loading Spinner -->
<app-loading-spinner></app-loading-spinner>
```

## 🔀 Routing

### Lazy Loading

Todos los módulos de features usan lazy loading:

```typescript
const routes: Routes = [
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./features/dashboard/dashboard.module').then((m) => m.DashboardModule),
    canActivate: [AuthGuard],
  },
];
```

### Navegación programática

```typescript
import { Router } from '@angular/router';

constructor(private router: Router) {}

// Navegar a ruta
this.router.navigate(['/dashboard']);

// Navegar con parámetros
this.router.navigate(['/users', userId]);

// Navegar con query params
this.router.navigate(['/search'], {
  queryParams: { q: 'angular' }
});
```

## ✅ Buenas Prácticas

### 1. Organización de Imports

```typescript
// Angular core
import { Component, OnInit } from '@angular/core';

// Angular modules
import { FormBuilder, FormGroup } from '@angular/forms';

// RxJS
import { Observable } from 'rxjs';
import { map, filter } from 'rxjs/operators';

// App modules
import { AuthService } from '@core/services/auth.service';
import { User } from '@core/models/user.model';
```

### 2. Unsubscribe de Observables

```typescript
import { Component, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export class MyComponent implements OnDestroy {
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.myService
      .getData()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        // Handle data
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

### 3. Uso de Async Pipe

```typescript
// Component
users$: Observable<User[]>;

ngOnInit() {
  this.users$ = this.api.get<User[]>('/users');
}

// Template
<div *ngFor="let user of users$ | async">
  {{ user.name }}
</div>
```

### 4. Tipado Fuerte

```typescript
// Definir interfaces para respuestas
interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

// Usar en servicios
getUsers(): Observable<ApiResponse<User[]>> {
  return this.http.get<ApiResponse<User[]>>('/users');
}
```

### 5. Formularios Reactivos

```typescript
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

export class MyComponent {
  myForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.myForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit() {
    if (this.myForm.valid) {
      const formData = this.myForm.value;
      // Process form data
    }
  }
}
```

## 📝 Ejemplos de Uso

### Ejemplo 1: Crear un nuevo servicio

```bash
ng generate service core/services/productos
```

```typescript
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

interface Producto {
  id: number;
  nombre: string;
  precio: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProductosService {
  constructor(private api: ApiService) {}

  getProductos(): Observable<Producto[]> {
    return this.api.get<Producto[]>('/productos');
  }

  getProducto(id: number): Observable<Producto> {
    return this.api.get<Producto>(`/productos/${id}`);
  }

  crearProducto(producto: Producto): Observable<Producto> {
    return this.api.post<Producto>('/productos', producto);
  }

  actualizarProducto(id: number, producto: Producto): Observable<Producto> {
    return this.api.put<Producto>(`/productos/${id}`, producto);
  }

  eliminarProducto(id: number): Observable<void> {
    return this.api.delete<void>(`/productos/${id}`);
  }
}
```

### Ejemplo 2: Crear un feature module

```bash
ng generate module features/productos --routing
ng generate component features/productos/lista
ng generate component features/productos/detalle
```

```typescript
// productos-routing.module.ts
const routes: Routes = [
  { path: '', component: ListaComponent },
  { path: ':id', component: DetalleComponent }
];

// En app-routing.module.ts
{
  path: 'productos',
  loadChildren: () => import('./features/productos/productos.module')
    .then(m => m.ProductosModule)
}
```

### Ejemplo 3: Usar pipes personalizados

```typescript
// truncate.pipe.ts ya está creado en shared/pipes

// Uso en template
<p>{{ longText | truncate:100 }}</p>
<p>{{ longText | truncate:50:'...' }}</p>
```

### Ejemplo 4: Crear un guard personalizado

```bash
ng generate guard core/guards/admin
```

```typescript
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AdminGuard {
  constructor(private router: Router, private authService: AuthService) {}

  canActivate(): boolean {
    const user = this.authService.currentUserValue;

    if (user && user.role === 'admin') {
      return true;
    }

    this.router.navigate(['/']);
    return false;
  }
}
```

## 🚀 Comandos Útiles

```bash
# Desarrollo
pnpm start                    # Iniciar servidor de desarrollo
pnpm run build                # Build de producción
pnpm test                     # Ejecutar tests

# Generación de código
ng g c <path>                 # Generar componente
ng g s <path>                 # Generar servicio
ng g m <path> --routing       # Generar módulo con routing
ng g guard <path>             # Generar guard
ng g interceptor <path>       # Generar interceptor
ng g pipe <path>              # Generar pipe
ng g directive <path>         # Generar directiva

# Análisis
ng lint                       # Ejecutar linter
ng build --stats-json         # Generar estadísticas
```

## 📖 Referencias

- [Angular Documentation](https://angular.io/docs)
- [RxJS Documentation](https://rxjs.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Angular Style Guide](https://angular.io/guide/styleguide)
