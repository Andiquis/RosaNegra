# Separación de Prelogin y Login

## Estructura de Componentes

### 1. PreloginComponent (`/prelogin`)

**Ubicación:** `src/app/features/auth/prelogin/`

**Propósito:** Selector de tipo de usuario (Administrador o Empresa)

**Funcionalidad:**

- Muestra dos tarjetas con las opciones de tipo de usuario
- Al seleccionar una opción, navega a `/login?type=admin` o `/login?type=company`
- Botón para regresar al inicio

**Archivos:**

- `prelogin.component.ts` - Lógica del componente
- `prelogin.component.html` - Vista con selector de usuario
- `prelogin.component.scss` - Estilos (importa de login.component.scss)

### 2. LoginComponent (`/login`)

**Ubicación:** `src/app/features/auth/login/`

**Propósito:** Formulario de inicio de sesión

**Funcionalidad:**

- Recibe el tipo de usuario desde query params (`?type=admin` o `?type=company`)
- Muestra badge del tipo de usuario seleccionado
- Formulario con usuario y contraseña
- Botón "Cambiar tipo de usuario" que regresa a `/prelogin`
- Enlace a registro

**Archivos:**

- `login.component.ts` - Lógica del formulario y validaciones
- `login.component.html` - Vista del formulario de login
- `login.component.scss` - Estilos completos

### 3. RegisterComponent (`/register`)

**Ubicación:** `src/app/features/auth/register/`

**Propósito:** Formulario de registro de nuevos usuarios

**Funcionalidad:**

- Formulario con usuario, email, contraseña y confirmación
- Enlace para regresar a `/prelogin`

**Archivos:**

- `register.component.ts` - Lógica del formulario
- `register.component.html` - Vista del formulario
- `register.component.scss` - Estilos (importa de login.component.scss)

## Rutas

```typescript
/                   → HomeComponent
/prelogin           → PreloginComponent (selector de tipo de usuario)
/login              → LoginComponent (formulario de login)
/login?type=admin   → LoginComponent (login como administrador)
/login?type=company → LoginComponent (login como empresa)
/register           → RegisterComponent (formulario de registro)
/auth/login         → Redirect a /prelogin
/auth/register      → Redirect a /register
/dashboard          → DashboardComponent (protegido con AuthGuard)
```

## Flujo de Navegación

### Flujo de Login:

1. Usuario visita `/` (Home)
2. Click en "Iniciar Sesión" → Navega a `/prelogin`
3. Selecciona tipo de usuario (Admin o Empresa) → Navega a `/login?type=admin` o `/login?type=company`
4. Completa formulario de login
5. Si es exitoso → Navega a `/dashboard`
6. Puede regresar a `/prelogin` con el botón "Cambiar tipo de usuario"

### Flujo de Registro:

1. Usuario visita `/` (Home) o está en `/prelogin`
2. Click en "Regístrate aquí" → Navega a `/register`
3. Completa formulario de registro
4. Link para regresar a `/prelogin` si ya tiene cuenta

## Código Clave

### PreloginComponent

```typescript
selectUserType(type: 'admin' | 'company'): void {
  // Navegar al login pasando el tipo de usuario
  this.router.navigate(['/login'], { queryParams: { type } });
}
```

### LoginComponent

```typescript
ngOnInit(): void {
  // Obtener tipo de usuario desde query params
  this.route.queryParams.subscribe((params) => {
    this.userType = params['type'] || 'admin';
  });
}

goBack(): void {
  // Regresar al selector de tipo de usuario
  this.router.navigate(['/prelogin']);
}
```

## Estilos

Todos los componentes de autenticación comparten los mismos estilos base:

- **PreloginComponent** y **RegisterComponent**: Importan estilos desde `login.component.scss`
- **LoginComponent**: Contiene todos los estilos (auth-container, user-type-selector, login-form-container, etc.)

## Comandos Útiles

```bash
# Desarrollo
npm run start

# Verificar rutas
# Visita: http://localhost:4200/prelogin
# Visita: http://localhost:4200/login?type=admin
# Visita: http://localhost:4200/register

# Build
npm run build
```

## Testing

Para probar el flujo completo:

1. Visita `http://localhost:4200`
2. Click en "Iniciar Sesión"
3. Selecciona "Administrador" o "Empresa"
4. Verifica que la URL sea `/login?type=admin` o `/login?type=company`
5. Verifica que el badge muestre el tipo correcto
6. Click en "Cambiar tipo de usuario" debe regresar a `/prelogin`
7. Click en "Regístrate aquí" debe ir a `/register`
