# 🌹 RosaNegra - Frontend Angular

<div align="center">

![Angular](https://img.shields.io/badge/Angular-20.x-red?style=for-the-badge&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=for-the-badge&logo=typescript)
![SCSS](https://img.shields.io/badge/SCSS-pink?style=for-the-badge&logo=sass)
![pnpm](https://img.shields.io/badge/pnpm-10.x-orange?style=for-the-badge&logo=pnpm)

**Aplicación Angular moderna, escalable y lista para producción**

[Demo](#) • [Documentación](./docs/DEVELOPMENT_GUIDE.md) • [Checklist](./docs/CHECKLIST.md)

</div>

---

## 📋 Tabla de Contenidos

- [📱 Plataformas Disponibles](#-plataformas-disponibles)
- [🎯 Características](#-características)
- [🏗️ Arquitectura](#️-arquitectura)
- [🚀 Inicio Rápido](#-inicio-rápido)
- [📁 Estructura del Proyecto](#-estructura-del-proyecto)
- [🔧 Desarrollo](#-desarrollo)
- [📚 Documentación](#-documentación)
- [🤝 Contribución](#-contribución)

---

## 📱 Plataformas Disponibles

Esta aplicación está disponible en múltiples plataformas:

| Plataforma       | Tecnología               | Estado         | Documentación                     |
| ---------------- | ------------------------ | -------------- | --------------------------------- |
| **🌐 Web (PWA)** | Angular + Service Worker | ✅             | Ver sección PWA                   |
| **📱 Android**   | Capacitor                | ✅             | [CAPACITOR.md](docs/CAPACITOR.md) |
| **🖥️ Linux**     | Electron                 | ✅             | [ELECTRON.md](docs/ELECTRON.md)   |
| **🪟 Windows**   | Electron                 | ✅             | [ELECTRON.md](docs/ELECTRON.md)   |
| **🍎 macOS**     | Electron                 | 🔄 En progreso | [ELECTRON.md](docs/ELECTRON.md)   |

### Quick Commands

```bash
# Web Development
pnpm run start

# Android APK
pnpm run cap:android

# Linux Desktop
pnpm run electron:build-linux

# Windows Desktop
pnpm run electron:build-windows
```

---

## 🎯 Características

### 🔐 Autenticación y Seguridad

- ✅ Sistema completo de login/registro
- ✅ JWT token management
- ✅ Guards para protección de rutas
- ✅ HTTP interceptors para auth y errores
- ✅ Manejo seguro de sesiones

### 🎨 UI/UX Moderna

- ✅ Diseño responsive (mobile, tablet, desktop)
- ✅ Componentes reutilizables
- ✅ Sistema de estilos consistente
- ✅ Animaciones y transiciones suaves
- ✅ Loading states y feedback visual

### ⚡ Performance

- ✅ Lazy loading de módulos
- ✅ Standalone components
- ✅ Optimización de bundles
- ✅ Change detection optimizada
- ✅ RxJS para programación reactiva

### 🏗️ Arquitectura

- ✅ Estructura modular clara (Core, Shared, Features)
- ✅ Separación de responsabilidades
- ✅ Código limpio y mantenible
- ✅ TypeScript con tipado fuerte
- ✅ Documentación completa

---

## 🏗️ Arquitectura

```
src/app/
├── core/              # 🎯 Servicios y lógica global
│   ├── guards/        # Protección de rutas
│   ├── interceptors/  # HTTP interceptors
│   ├── models/        # Modelos de datos
│   └── services/      # Servicios singleton
│
├── shared/            # 🔧 Código reutilizable
│   ├── components/    # Componentes UI
│   ├── directives/    # Directivas custom
│   └── pipes/         # Pipes custom
│
└── features/          # 📦 Módulos de negocio
    ├── home/          # Página principal
    ├── auth/          # Autenticación
    └── dashboard/     # Panel de control
```

---

## 🚀 Inicio Rápido

### Prerequisitos

- Node.js 20.x o superior
- pnpm 10.x o superior

### Instalación

```bash
# 1. Clonar el repositorio (si aplica)
git clone <repository-url>
cd frontend

# 2. Instalar dependencias
pnpm install

# 3. Iniciar servidor de desarrollo
pnpm start

# 4. Abrir en navegador
# http://localhost:4200/
```

### Build de Producción

```bash
# Build optimizado
pnpm run build

# Los archivos se generarán en dist/frontend/browser/
```

---

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── guards/
│   │   │   │   └── auth.guard.ts
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts
│   │   │   │   └── error.interceptor.ts
│   │   │   ├── models/
│   │   │   │   └── user.model.ts
│   │   │   └── services/
│   │   │       ├── auth.service.ts
│   │   │       └── api.service.ts
│   │   │
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── navbar/
│   │   │   │   └── loading-spinner/
│   │   │   ├── directives/
│   │   │   │   └── highlight.directive.ts
│   │   │   └── pipes/
│   │   │       └── truncate.pipe.ts
│   │   │
│   │   └── features/
│   │       ├── home/           # Página de inicio
│   │       ├── auth/           # Login y Registro
│   │       └── dashboard/      # Panel protegido
│   │
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   │
│   └── styles.scss            # Estilos globales
│
├── docs/                      # 📚 Documentación
│   ├── DEVELOPMENT_GUIDE.md   # Guía de desarrollo detallada
│   ├── CHECKLIST.md          # Lista de tareas
│   ├── SUMMARY.md            # Resumen del proyecto
│   ├── ARCHITECTURE.md       # Arquitectura del proyecto
│   └── PROJECT_README.md     # Documentación técnica
│
└── README.md                 # Este archivo
```

---

## 🔧 Desarrollo

### Comandos Principales

```bash
# Desarrollo
pnpm start                    # Servidor de desarrollo
pnpm run build                # Build de producción
pnpm test                     # Tests unitarios
pnpm run lint                 # Linter

# Generar código
ng g c <path>                 # Componente
ng g s <path>                 # Servicio
ng g m <path> --routing       # Módulo con routing
ng g guard <path>             # Guard
ng g interceptor <path>       # Interceptor
ng g pipe <path>              # Pipe
ng g directive <path>         # Directiva
```

### Configuración de Entornos

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api', // ← Cambiar por tu backend
  appName: 'RosaNegra Frontend',
  version: '1.0.0',
};
```

### Servicios Principales

#### AuthService

```typescript
// Login
this.authService.login(username, password).subscribe({
  next: () => this.router.navigate(['/dashboard']),
  error: (error) => console.error(error),
});

// Logout
this.authService.logout();

// Usuario actual
this.authService.currentUser.subscribe((user) => {
  console.log('Usuario:', user);
});
```

#### ApiService

```typescript
// GET
this.api.get<User[]>('/users').subscribe((users) => {});

// POST
this.api.post<User>('/users', data).subscribe((user) => {});

// PUT
this.api.put<User>('/users/1', data).subscribe((user) => {});

// DELETE
this.api.delete('/users/1').subscribe(() => {});
```

---

## 📚 Documentación

| Archivo                                             | Descripción                                |
| --------------------------------------------------- | ------------------------------------------ |
| [DEVELOPMENT_GUIDE.md](./docs/DEVELOPMENT_GUIDE.md) | Guía completa de desarrollo con ejemplos   |
| [CHECKLIST.md](./docs/CHECKLIST.md)                 | Lista de tareas para iniciar el desarrollo |
| [SUMMARY.md](./docs/SUMMARY.md)                     | Resumen ejecutivo del proyecto             |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md)           | Arquitectura y diagramas del proyecto      |
| [PROJECT_README.md](./docs/PROJECT_README.md)       | Documentación técnica detallada            |

---

## 🎯 Rutas Disponibles

| Ruta             | Componente         | Protegida | Descripción          |
| ---------------- | ------------------ | --------- | -------------------- |
| `/`              | HomeComponent      | ❌        | Página principal     |
| `/auth/login`    | LoginComponent     | ❌        | Inicio de sesión     |
| `/auth/register` | RegisterComponent  | ❌        | Registro de usuarios |
| `/dashboard`     | DashboardComponent | ✅        | Panel de control     |

---

## 🎨 Sistema de Diseño

### Colores

```scss
--primary-color: #667eea;
--secondary-color: #764ba2;
--accent-color: #ff6b9d;
--success-color: #28a745;
--danger-color: #dc3545;
```

### Componentes UI

- ✅ Botones (primary, secondary, accent, success, danger)
- ✅ Cards con hover effects
- ✅ Formularios con validación
- ✅ Alertas (success, danger, warning, info)
- ✅ Loading spinners
- ✅ Navbar responsive

---

## 🧪 Testing

```bash
# Ejecutar tests
pnpm test

# Tests con cobertura
pnpm test -- --code-coverage

# Tests en modo watch
pnpm test -- --watch
```

---

## 📦 Scripts Disponibles

```json
{
  "start": "ng serve", // Servidor de desarrollo
  "build": "ng build", // Build de producción
  "watch": "ng build --watch", // Build en modo watch
  "test": "ng test", // Tests unitarios
  "lint": "ng lint" // Linter
}
```

---

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Convenciones de Código

- Usar TypeScript con tipado fuerte
- Seguir [Angular Style Guide](https://angular.io/guide/styleguide)
- Escribir tests para nuevas funcionalidades
- Documentar código complejo
- Usar conventional commits

---

## 📄 Licencia

Este proyecto es parte de RosaNegra.

---

## 👥 Equipo

Desarrollado con ❤️ por el equipo de RosaNegra

---

## 🔗 Enlaces Útiles

- [Angular Documentation](https://angular.io/docs)
- [RxJS Documentation](https://rxjs.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Electron Documentation](https://www.electronjs.org/docs)

---

## 📦 Distribución Multiplataforma

### 🖥️ Desktop (Electron)

**Construir para Linux:**

```bash
pnpm run electron:build-linux
# Genera: electron-dist/XQ Asis-0.0.0.AppImage (~136 MB)
```

**Construir para Windows:**

```bash
pnpm run electron:build-windows
# Genera: electron-dist/XQ Asis Setup 0.0.0.exe (~170 MB)
```

**Desarrollo Desktop:**

```bash
# Terminal 1: Servidor Angular
pnpm run start

# Terminal 2: Ventana Electron
pnpm run electron
```

📖 **Documentación completa:** [docs/ELECTRON.md](docs/ELECTRON.md)

### 📱 Mobile (Capacitor)

**Construir APK Android:**

```bash
# Sincronizar código
pnpm run cap:sync

# Abrir Android Studio (o command-line)
pnpm run cap:android

# O build directo con Gradle
cd android && ./gradlew assembleDebug
```

**Resultado:** `android/app/build/outputs/apk/debug/app-debug.apk` (~50 MB)

📖 **Documentación completa:** [docs/CAPACITOR.md](docs/CAPACITOR.md)

### 🌐 Web (PWA)

**Build de producción:**

```bash
pnpm run build
# Genera: dist/frontend/browser/
```

**Servir localmente:**

```bash
npx http-server dist/frontend/browser -p 8080
```

La PWA se puede instalar directamente desde el navegador.

---

## 📊 Estado del Proyecto

✅ **Proyecto completamente funcional en múltiples plataformas**

### Backend & Core

- ✅ 2 Servicios principales (Auth, API)
- ✅ 1 Guard de autenticación
- ✅ 2 HTTP Interceptors
- ✅ 6 Componentes funcionales
- ✅ 1 Pipe personalizado
- ✅ 1 Directiva personalizada
- ✅ 3 Módulos de features
- ✅ Sistema de estilos global

### Plataformas

- ✅ PWA con Service Worker
- ✅ Android con Capacitor
- ✅ Linux con Electron (AppImage, DEB)
- ✅ Windows con Electron (NSIS, Portable)
- 🔄 macOS con Electron (en progreso)

### Documentación

- ✅ Guía de desarrollo
- ✅ Checklist de funcionalidades
- ✅ Documentación de Capacitor
- ✅ Documentación de Electron
- ✅ GitHub Actions workflows

---

## 📥 Descargas

| Plataforma  | Archivo                   | Tamaño  |
| ----------- | ------------------------- | ------- |
| **Android** | `app-debug.apk`           | ~50 MB  |
| **Linux**   | `XQ Asis-0.0.0.AppImage`  | ~136 MB |
| **Windows** | `XQ Asis Setup 0.0.0.exe` | ~170 MB |
| **Web/PWA** | Navegador                 | ~1 MB   |

_Los archivos se generan en `electron-dist/` (desktop) y `android/app/build/outputs/apk/` (mobile)_

---

<div align="center">

**🚀 Aplicación multiplataforma lista para producción**

Made with ❤️ using Angular 20.x • Capacitor 7.x • Electron 39.x

</div>

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
