// Proyecto Angular - RosaNegra Frontend

Este proyecto fue generado con [Angular CLI](https://github.com/angular/angular-cli).

## 🚀 Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/                 # Servicios, guards, interceptors globales
│   │   │   ├── guards/           # Guards de ruta
│   │   │   ├── interceptors/     # HTTP interceptors
│   │   │   ├── models/           # Modelos de datos
│   │   │   └── services/         # Servicios globales
│   │   ├── features/             # Módulos de características
│   │   │   ├── auth/             # Autenticación
│   │   │   ├── dashboard/        # Dashboard
│   │   │   └── home/             # Página principal
│   │   └── shared/               # Componentes, directivas y pipes compartidos
│   │       ├── components/       # Componentes reutilizables
│   │       ├── directives/       # Directivas personalizadas
│   │       └── pipes/            # Pipes personalizados
│   └── environments/             # Configuraciones de entorno
├── angular.json                  # Configuración de Angular
├── package.json                  # Dependencias del proyecto
└── tsconfig.json                 # Configuración de TypeScript
```

## 📦 Instalación

```bash
# Instalar dependencias
pnpm install
```

## 🛠️ Desarrollo

```bash
# Servidor de desarrollo
pnpm start

# La aplicación se abrirá en http://localhost:4200/
```

## 🏗️ Construcción

```bash
# Build de producción
pnpm run build

# Los archivos se generarán en el directorio dist/
```

## 🧪 Testing

```bash
# Ejecutar tests unitarios
pnpm test

# Ejecutar tests con cobertura
pnpm run test -- --code-coverage
```

## 📋 Características Principales

### Core Module

- **AuthService**: Manejo de autenticación y sesión de usuario
- **ApiService**: Servicio HTTP centralizado para comunicación con el backend
- **AuthGuard**: Protección de rutas que requieren autenticación
- **AuthInterceptor**: Añade token de autorización a las peticiones HTTP
- **ErrorInterceptor**: Manejo centralizado de errores HTTP

### Shared Module

- **NavbarComponent**: Barra de navegación reutilizable
- **LoadingSpinnerComponent**: Componente de carga
- **TruncatePipe**: Pipe para truncar texto
- **HighlightDirective**: Directiva para resaltar elementos

### Features

- **Home**: Página de inicio con presentación del proyecto
- **Auth**: Módulo de autenticación (login y registro)
- **Dashboard**: Panel de control protegido con AuthGuard

## 🔧 Configuración

### Entornos

Los archivos de configuración se encuentran en `src/environments/`:

- `environment.ts`: Desarrollo
- `environment.prod.ts`: Producción

### Variables de Entorno

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  appName: 'RosaNegra Frontend',
  version: '1.0.0',
};
```

## 📚 Comandos Útiles

```bash
# Generar componente
ng generate component features/mi-componente

# Generar servicio
ng generate service core/services/mi-servicio

# Generar módulo
ng generate module features/mi-modulo --routing

# Generar guard
ng generate guard core/guards/mi-guard

# Generar interceptor
ng generate interceptor core/interceptors/mi-interceptor

# Generar pipe
ng generate pipe shared/pipes/mi-pipe

# Generar directiva
ng generate directive shared/directives/mi-directiva
```

## 🎨 Estilos

El proyecto utiliza SCSS para los estilos. Los archivos de estilos globales se encuentran en `src/styles.scss`.

## 🔐 Autenticación

El sistema de autenticación incluye:

- Login con usuario y contraseña
- Registro de nuevos usuarios
- Almacenamiento de token en localStorage
- AuthGuard para proteger rutas
- AuthInterceptor para añadir token a las peticiones
- ErrorInterceptor para manejar errores 401

## 📱 Responsive

La aplicación está diseñada para ser completamente responsive y funcionar en:

- Dispositivos móviles (< 768px)
- Tablets (768px - 1024px)
- Desktop (> 1024px)

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es parte de RosaNegra.

## 👥 Equipo

Desarrollado con ❤️ por el equipo de RosaNegra
