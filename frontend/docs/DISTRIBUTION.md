# 📦 Resumen de Aplicaciones Multiplataforma - XQ Asis

**Fecha de generación:** 2 de noviembre de 2025

---

## ✅ Aplicaciones Generadas

### 🖥️ Linux Desktop

| Archivo                    | Tamaño  | Ubicación                      | Uso                                 |
| -------------------------- | ------- | ------------------------------ | ----------------------------------- |
| **XQ Asis-0.0.0.AppImage** | 136 MB  | `electron-dist/`               | Ejecutable portable, requiere FUSE2 |
| **Carpeta extraída**       | ~350 MB | `electron-dist/squashfs-root/` | Alternativa sin FUSE                |

**Cómo usar (AppImage):**

```bash
chmod +x XQ\ Asis-0.0.0.AppImage
./XQ\ Asis-0.0.0.AppImage
```

**Cómo usar (Extraído):**

```bash
cd squashfs-root/
./frontend
```

### 🪟 Windows Desktop

| Archivo                     | Tamaño | Ubicación        | Tipo                |
| --------------------------- | ------ | ---------------- | ------------------- |
| **XQ Asis Setup 0.0.0.exe** | 111 MB | `electron-dist/` | Instalador NSIS     |
| **XQ Asis 0.0.0.exe**       | 111 MB | `electron-dist/` | Ejecutable portable |

**Cómo usar (Instalador):**

- Doble click en `XQ Asis Setup 0.0.0.exe`
- Sigue el asistente de instalación
- Se instala en `C:\Program Files\XQ Asis\`
- Crea accesos directos automáticamente

**Cómo usar (Portable):**

- Doble click en `XQ Asis 0.0.0.exe`
- No requiere instalación
- Ejecuta directamente desde cualquier carpeta

### 📱 Android Mobile

| Archivo           | Tamaño | Ubicación                              |
| ----------------- | ------ | -------------------------------------- |
| **app-debug.apk** | ~50 MB | `android/app/build/outputs/apk/debug/` |

**Cómo instalar:**

1. Transferir APK al dispositivo Android
2. Habilitar "Orígenes desconocidos" en Ajustes
3. Abrir el APK e instalar

### 🌐 Web (PWA)

| Componente           | Tamaño               | Ubicación                |
| -------------------- | -------------------- | ------------------------ |
| **Build producción** | ~115 KB (comprimido) | `dist/frontend/browser/` |
| **Service Worker**   | Incluido             | Con manifest PWA         |

**Cómo usar:**

1. Servir con cualquier servidor web
2. Abrir en navegador Chrome/Edge
3. Click en "Instalar app" en la barra de direcciones

---

## 📊 Comparación de Plataformas

| Característica      | Electron (Desktop) | Capacitor (Mobile) | PWA (Web)       |
| ------------------- | ------------------ | ------------------ | --------------- |
| **Tamaño**          | 111-136 MB         | ~50 MB             | ~1 MB           |
| **Instalación**     | Ejecutable nativo  | APK                | Desde navegador |
| **Offline**         | ✅ Completo        | ✅ Completo        | ⚠️ Limitado     |
| **Actualizaciones** | Manual/Auto        | Manual/Tiendas     | Automático      |
| **APIs Nativas**    | ✅ Desktop         | ✅ Mobile          | ❌ Limitado     |
| **Distribución**    | Descarga directa   | APK/Google Play    | URL web         |

---

## 🚀 Comandos de Construcción

### Construcción Individual

```bash
# Linux Desktop
pnpm run electron:build-linux

# Windows Desktop
pnpm run electron:build-windows

# Android Mobile
pnpm run cap:android
cd android && ./gradlew assembleDebug

# Web PWA
pnpm run build
```

### Construcción Múltiple

```bash
# Linux + Windows
pnpm run electron:build-all

# Todas las plataformas (manual)
pnpm run build && \
pnpm run electron:build-all && \
pnpm run cap:sync && \
cd android && ./gradlew assembleDebug
```

---

## 📥 Distribución

### Opción 1: GitHub Releases (Recomendado)

```bash
# 1. Crear tag
git tag v1.0.0
git push origin v1.0.0

# 2. Crear release en GitHub
# 3. Subir archivos desde electron-dist/ y android/app/build/outputs/apk/
```

### Opción 2: Servidor Propio

```bash
# Subir a servidor web
scp electron-dist/*.{AppImage,exe} user@server:/downloads/
scp android/app/build/outputs/apk/debug/app-debug.apk user@server:/downloads/
```

### Opción 3: Compartir Directamente

- **Desktop:** Enviar archivos .AppImage o .exe
- **Mobile:** Enviar APK por email/USB/Drive
- **Web:** Publicar en hosting y compartir URL

---

## 🔧 Requisitos de Sistema

### Para Usuarios Finales

#### Linux:

- Ubuntu 20.04+ (o equivalente)
- FUSE2 instalado (para AppImage)
- 200 MB espacio libre

#### Windows:

- Windows 10/11
- 250 MB espacio libre
- Sin requisitos adicionales

#### Android:

- Android 7.0+ (API 24+)
- 100 MB espacio libre

#### Web/PWA:

- Navegador moderno (Chrome, Edge, Firefox, Safari)
- Conexión a internet (primera carga)

---

## 📖 Documentación Completa

- **Capacitor (Android/iOS):** [docs/CAPACITOR.md](CAPACITOR.md)
- **Electron (Desktop):** [docs/ELECTRON.md](ELECTRON.md)
- **Desarrollo General:** [../README.md](../README.md)

---

## ✅ Checklist de Distribución

### Antes de Distribuir:

- [ ] Actualizar versión en `package.json`
- [ ] Construir todas las plataformas
- [ ] Probar ejecutables en sistemas limpios
- [ ] Actualizar CHANGELOG
- [ ] Crear tag de versión en Git
- [ ] Generar release notes
- [ ] Subir archivos a GitHub Releases
- [ ] Actualizar enlaces de descarga
- [ ] Notificar a usuarios

### Testing Recomendado:

#### Linux:

- [ ] Ubuntu 22.04
- [ ] Ubuntu 24.04
- [ ] Fedora (opcional)

#### Windows:

- [ ] Windows 10
- [ ] Windows 11

#### Android:

- [ ] Android 10+
- [ ] Diferentes fabricantes (Samsung, Xiaomi, etc.)

---

## 🐛 Troubleshooting Común

### Linux: "FUSE not found"

**Solución:**

```bash
sudo apt install libfuse2t64 || sudo apt install libfuse2
```

O usar versión extraída:

```bash
./XQ\ Asis-0.0.0.AppImage --appimage-extract
cd squashfs-root && ./frontend
```

### Windows: "Windows Defender bloqueó la app"

**Solución:**

- Click en "Más información"
- Click en "Ejecutar de todas formas"
- Esto es normal para apps sin firma digital

### Android: "App no instalada"

**Solución:**

1. Habilitar "Orígenes desconocidos" en Ajustes
2. Verificar que hay espacio suficiente
3. Desinstalar versión anterior si existe

---

## 📊 Estadísticas del Proyecto

### Tamaños Finales

- **Código fuente Angular:** ~5 MB
- **Build optimizado (web):** 115 KB comprimido
- **APK Android:** 50 MB
- **AppImage Linux:** 136 MB
- **Instalador Windows:** 111 MB
- **Portable Windows:** 111 MB

### Tiempo de Construcción (aproximado)

- **Build Angular:** ~8 segundos
- **Build Capacitor:** ~30 segundos
- **Build Electron Linux:** ~2 minutos (primera vez)
- **Build Electron Windows:** ~3 minutos (primera vez)

_Builds posteriores son más rápidos gracias al caché_

---

## 🎉 ¡Listo para Distribuir!

Todos los ejecutables están listos en:

- 📁 `electron-dist/` - Desktop (Linux y Windows)
- 📁 `android/app/build/outputs/apk/debug/` - Android
- 📁 `dist/frontend/browser/` - Web/PWA

---

**Fecha de creación:** 2 de noviembre de 2025  
**Versión de la app:** 0.0.0  
**Stack tecnológico:** Angular 20 + Capacitor 7 + Electron 39
