<div align="center">
  <img src="assets/1.png" alt="RosaNegra Banner" width="800" style="border-radius: 10px;">
  <br/><br/>
  <h1>🌑 RosaNegra <br> Sistema de Asistencia y Auth Multifrontend</h1>
  <p><strong>Plataforma integral escalable basada en micro-aplicaciones Angular y un Backend robusto en NestJS</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular" />
    <img src="https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS">
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  </p>
</div>

---

## 📋 Descripción General

**RosaNegra** es la base sólida, estructurada y escalable diseñada originalmente para un **Sistema de Asistencia Integral**, destacándose radicalmente por su innovador **Módulo de Autenticación Multifrontend**. 

En lugar de construir una aplicación monolítica gigantesca que congestione la experiencia de usuario, el sistema divide las responsabilidades en múltiples portales web (Frontends) especializados según el rol. Todos ellos se conectan de manera segura a un único Backend centralizado y de alta eficiencia, asegurando máxima seguridad, control de sesiones y velocidad en la gestión operativa de empleados, sucursales y registros.

---

## 🏗️ Arquitectura del Sistema

La arquitectura promueve la separación de áreas y aisla las interfaces de usuario. Todo es orquestado por un núcleo transaccional en **NestJS**.

### 🔧 1. Backend Centralizado (`/backend`)
- Construido con **NestJS**, **TypeORM** y bases de datos **MySQL**.
- Core del sistema que expone toda el API RESTful.
- **Autenticación (Auth):** Gestiona la expedición y control de *Access* y *Refresh Tokens* usando JWT de manera segura.
- **Autorización Selectiva:** Control de roles jerárquicos (SuperAdmin, Admin, User) validados globalmente por Guards como `@JwtAuthGuard`.
- Lógica de negocio relacional: Empresas, Sucursales y vinculación de Personal.

### 💻 2. Ecosistema de Micro-Portales (Angular 21)
El cliente está subdividido en cuatro entornos independientes:

1. 🏢 **`frontend/` (Dashboard Administrador):** El portal administrativo donde los gerentes pueden gestionar las métricas, crear enlaces de invitación y aprobar/rechazar el ingreso de personal, definiendo sus roles y salarios.
2. 👑 **`fr_root/` (Portal SuperAdmin):** Panel maestro general diseñado con TailwindCSS, exclusivo para gestionar el alcance general de las franquicias o administradores globales.
3. 🏭 **`fr_empresa/` (Portal B2B):** Interfaz dedicada a los administradores de cada empresa, limitados únicamente a la gestión y supervisión de la asistencia en sus propias sucursales.
4. 🧑‍💼 **`fr_user/` (Portal del Empleado):** Portal limpio para que el trabajador de base consulte su estatus, solicite su ingreso mediante un "código de invitación" y donde más adelante se integrará el registro oficial de su asistencia (reloj checador).

---

## ✨ Características de Impacto

### 🔐 Módulo Centralizado Multifrontend
- Un empleado no puede iniciar sesión en la URL de la empresa si no cuenta con dicho permiso en el JWT central; el sistema redirige o deniega basándose en lógica unificada.
- Implementación de estado visual responsivo incluyendo protección de rutas completa.

### 👥 Onboarding Dinámico
- El módulo de "Solicitudes de Sucursal" permite invitar trabajadores con una URL encriptada. El empleado se registra y queda "Pendiente". El admin revisa y lo convierte en "Aprobado" completando datos financieros (salario/cargo).

### 📈 Base para Sistema de Asistencia Biométrico o Remoto
- Con la compleja estructura relacional de `Usuario -> Estado Aprobado -> Sucursal -> Empresa` completamente testeada e implementada, sentar el módulo de registros horarios, vacaciones y ausencias es ahora el siguiente paso natural y rápido para RosaNegra.

---

## 📸 Interfaz y Dashboard

Se integran diseños impecables construidos principalmente sobre SCSS modulares, colores semánticos dinámicos, animaciones y sombras.

<div align="center">
  <img src="assets/2.png" width="48%" style="border-radius: 8px; margin: 1%; box-shadow: 0px 4px 10px rgba(0,0,0,0.1);">
  <img src="assets/3.png" width="48%" style="border-radius: 8px; margin: 1%; box-shadow: 0px 4px 10px rgba(0,0,0,0.1);">
  <img src="assets/4.png" width="48%" style="border-radius: 8px; margin: 1%; box-shadow: 0px 4px 10px rgba(0,0,0,0.1);">
  <img src="assets/1.png" width="48%" style="border-radius: 8px; margin: 1%; box-shadow: 0px 4px 10px rgba(0,0,0,0.1);">
</div>

---

## 🚀 Despliegue en Entorno de Desarrollo

Para correr la plataforma con éxito, necesitas iniciar tanto el Backend, como uno (o varios) de los frontends.

### Requisitos
- Node.js >= 18.x
- Gestor de dependencias **pnpm** `^10.18.0`
- Base de datos MySQL local o en nube.

### 1. Levantar el Motor Backend
Asegúrate de configurar las variables de entorno en tu `.env`.
```bash
cd backend
pnpm install
pnpm start:dev
```

### 2. Levantar los Entornos Frontends
Dirígete a la carpeta del frente que quieras consultar y lánzalo:
```bash
cd frontend     # o cd fr_root / cd fr_user / cd fr_empresa
pnpm install
pnpm start
```

---

## 🛡️ Seguridad Fundamental
- DTOs validados con estrictas reglas de `class-validator` en NestJS.
- CORS habilitado modularmente para que todos los sistemas frontend interactúen sin bloquearse entre ellos, pero negando accesos al exterior.
- Rutas públicas vs privadas completamente testeadas.

---
<div align="center">
  <p><i>💡 Documentación generada para estructurar la integración general del ecosistema RosaNegra. Constantemente iterando hacia el MVP de Asistencia total.</i></p>
</div>
