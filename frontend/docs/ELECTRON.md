# 🖥️ Electron - Aplicaciones de Escritorio

Documentación completa para construir y distribuir **XQ Asis** como aplicación de escritorio para Linux, Windows y macOS usando Electron.

---

## 📋 Tabla de Contenidos

1. [¿Qué es Electron?](#qué-es-electron)
2. [Instalación](#instalación)
3. [Configuración](#configuración)
4. [Desarrollo](#desarrollo)
5. [Construcción (Build)](#construcción-build)
6. [Distribución](#distribución)
7. [Actualización de Íconos](#actualización-de-íconos)
8. [Troubleshooting](#troubleshooting)
9. [Comandos de Referencia](#comandos-de-referencia)

---

## 🤔 ¿Qué es Electron?

**Electron** es un framework que permite crear aplicaciones de escritorio multiplataforma usando tecnologías web (HTML, CSS, JavaScript). Empresas como VS Code, Slack, Discord y Figma usan Electron.

### Ventajas:

- ✅ Una sola base de código para Linux, Windows y macOS
- ✅ Acceso completo al sistema operativo (archivos, notificaciones, etc.)
- ✅ No requiere conexión a internet
- ✅ Instalación nativa como cualquier aplicación
- ✅ Actualizaciones automáticas (configurable)

### Comparación con otras tecnologías:

| Característica   | Electron            | PWA             | Capacitor    |
| ---------------- | ------------------- | --------------- | ------------ |
| **Plataformas**  | Windows, Mac, Linux | Navegadores     | Android, iOS |
| **Instalación**  | Ejecutable nativo   | Desde navegador | APK/IPA      |
| **Tamaño**       | ~150 MB             | ~1 MB           | ~50 MB       |
| **Offline**      | ✅ Total            | ⚠️ Limitado     | ✅ Total     |
| **APIs Nativas** | ✅ Completas        | ❌ Limitadas    | ✅ Móviles   |

---

## 📦 Instalación

### Prerrequisitos

- Node.js 20+ instalado
- pnpm instalado
- Angular CLI configurado

### Instalar Electron

```bash
cd /home/andi/vXcode/RosaNegra/frontend
pnpm add -D electron electron-builder
```

**Paquetes instalados:**

- `electron` - Runtime de Electron
- `electron-builder` - Herramienta para empaquetar y distribuir

---

## ⚙️ Configuración

### 1. Archivo principal: `electron.js`

Este archivo es el punto de entrada de Electron. Ya está configurado en la raíz del proyecto:

```javascript
const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, 'public/icons/icon-512x512.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // En desarrollo: carga desde servidor local
  // En producción: carga archivos locales
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:4200');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/frontend/browser/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
```

### 2. Configuración en `package.json`

```json
{
  "main": "electron.js",
  "scripts": {
    "electron": "NODE_ENV=development electron .",
    "electron:build": "npm run build && electron-builder",
    "electron:build-linux": "npm run build && electron-builder --linux",
    "electron:build-windows": "npm run build && electron-builder --windows",
    "electron:build-all": "npm run build && electron-builder --linux --windows"
  },
  "build": {
    "appId": "com.rosanegra.xqasis",
    "productName": "XQ Asis",
    "directories": {
      "output": "electron-dist"
    },
    "files": ["dist/**/*", "electron.js", "public/**/*"],
    "linux": {
      "target": ["AppImage", "deb"],
      "category": "Utility",
      "icon": "public/icons/icon-512x512.png"
    },
    "win": {
      "target": ["nsis", "portable"],
      "icon": "public/icons/icon-512x512.png"
    }
  }
}
```

**Explicación de la configuración:**

- **`appId`**: Identificador único de la app
- **`productName`**: Nombre visible de la aplicación
- **`directories.output`**: Carpeta donde se guardan los ejecutables
- **`files`**: Archivos incluidos en el build
- **`linux.target`**: Formatos para Linux (AppImage y .deb)
- **`win.target`**: Formatos para Windows (instalador NSIS y portable)

---

## 🛠️ Desarrollo

### Modo desarrollo con hot reload

1. **Inicia el servidor Angular:**

```bash
pnpm run start
```

2. **En otra terminal, inicia Electron:**

```bash
pnpm run electron
```

La app se abrirá en una ventana de Electron conectada a `localhost:4200`. Los cambios en el código se reflejarán automáticamente.

**Ventajas del modo desarrollo:**

- ✅ Hot reload automático
- ✅ DevTools abierto por defecto
- ✅ Recarga rápida sin recompilar

---

## 🔨 Construcción (Build)

### Para Linux (Ubuntu/Debian)

```bash
pnpm run electron:build-linux
```

**Archivos generados:**

- `electron-dist/XQ Asis-0.0.0.AppImage` (~136 MB)
- `electron-dist/xq-asis_0.0.0_amd64.deb` (si se completa)

**AppImage** - Recomendado para distribución:

- ✅ Funciona en cualquier distribución Linux
- ✅ No requiere instalación
- ✅ Portable (USB, carpeta compartida)
- ⚠️ Requiere FUSE2 instalado

**DEB** - Para Ubuntu/Debian:

- ✅ Se integra al sistema operativo
- ✅ Aparece en el menú de aplicaciones
- ✅ Se instala con `dpkg` o doble click

### Para Windows

**Opción 1: Desde Linux con Wine**

```bash
# Instalar Wine (primera vez)
sudo dpkg --add-architecture i386
sudo apt update
sudo apt install -y wine wine32 wine64

# Construir
pnpm run electron:build-windows
```

**Archivos generados:**

- `electron-dist/XQ Asis Setup 0.0.0.exe` (~170 MB) - Instalador
- `electron-dist/XQ Asis 0.0.0.exe` (~150 MB) - Portable

**Opción 2: En Windows nativo**

```bash
pnpm install
pnpm run electron:build-windows
```

**Opción 3: Con GitHub Actions**

El proyecto incluye un workflow en `.github/workflows/electron-build.yml` que construye automáticamente para todas las plataformas cuando haces push con un tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Los archivos se descargan desde la pestaña "Actions" en GitHub.

### Construir para todas las plataformas

```bash
pnpm run electron:build-all
```

⚠️ **Nota:** Construir para macOS requiere estar en macOS debido a restricciones de Apple.

---

## 📤 Distribución

### Linux AppImage

**Para usuarios:**

1. Descarga `XQ Asis-0.0.0.AppImage`
2. Da permisos de ejecución:
   ```bash
   chmod +x XQ\ Asis-0.0.0.AppImage
   ```
3. Ejecuta:
   ```bash
   ./XQ\ Asis-0.0.0.AppImage
   ```

**Si falta FUSE2:**

```bash
# Ubuntu 24.04+
sudo apt install libfuse2t64

# Ubuntu anterior
sudo apt install libfuse2
```

**Alternativa sin FUSE:**

```bash
./XQ\ Asis-0.0.0.AppImage --appimage-extract
cd squashfs-root
./frontend
```

### Linux DEB

```bash
# Instalar
sudo dpkg -i xq-asis_0.0.0_amd64.deb

# Ejecutar desde menú o terminal
xq-asis

# Desinstalar
sudo apt remove xq-asis
```

### Windows

**Instalador NSIS (recomendado):**

- Doble click en `XQ Asis Setup 0.0.0.exe`
- Sigue el asistente de instalación
- Se crea acceso directo en escritorio y menú inicio
- Se instala en `C:\Program Files\XQ Asis\`

**Portable:**

- Doble click en `XQ Asis 0.0.0.exe`
- No requiere instalación
- Se puede ejecutar desde USB

### Subir a GitHub Releases

```bash
# Crear tag y release
git tag v1.0.0
git push origin v1.0.0

# Subir archivos a GitHub Releases
# 1. Ve a tu repo en GitHub
# 2. Click en "Releases" > "Create new release"
# 3. Selecciona el tag v1.0.0
# 4. Arrastra los archivos desde electron-dist/
# 5. Publica el release
```

---

## 🎨 Actualización de Íconos

### Formato requerido

Electron usa el ícono de `public/icons/icon-512x512.png` por defecto.

**Recomendaciones:**

- **Tamaño:** 512x512 px mínimo (1024x1024 ideal)
- **Formato:** PNG con transparencia
- **Diseño:** Simple y reconocible en tamaños pequeños

### Generar íconos para todas las plataformas

1. **Instalar herramienta:**

```bash
pnpm add -D electron-icon-builder
```

2. **Crear ícono base:**
   Coloca tu logo en `public/icons/icon.png` (1024x1024)

3. **Generar todos los tamaños:**

```bash
npx electron-icon-builder --input=public/icons/icon.png --output=public/icons
```

### Íconos específicos por plataforma

**Linux:** `.png` (automático)
**Windows:** Puedes usar `.ico` modificando `package.json`:

```json
"win": {
  "icon": "public/icons/icon.ico"
}
```

**macOS:** Requiere `.icns` (solo en Mac):

```json
"mac": {
  "icon": "public/icons/icon.icns"
}
```

---

## 🐛 Troubleshooting

### Error: "document is not defined"

**Causa:** Angular SSR intentando acceder a APIs del navegador durante el build.

**Solución:** Este error es normal durante el prerendering y no afecta el build final. La app funciona correctamente.

### Error: "FUSE not found" (Linux)

**Causa:** AppImage requiere FUSE2.

**Solución:**

```bash
sudo apt install libfuse2t64 || sudo apt install libfuse2
```

**O extraer manualmente:**

```bash
./XQ\ Asis-0.0.0.AppImage --appimage-extract
cd squashfs-root && ./frontend
```

### Error: "Wine not found"

**Causa:** Intentas construir para Windows sin Wine instalado.

**Solución:**

```bash
sudo dpkg --add-architecture i386
sudo apt update
sudo apt install -y wine wine32 wine64
```

### La app no carga en producción

**Causa:** Ruta incorrecta a `dist/frontend/browser/index.html`

**Solución:** Verifica que `electron.js` tenga:

```javascript
mainWindow.loadFile(path.join(__dirname, 'dist/frontend/browser/index.html'));
```

### Build muy lento

**Causa:** Electron descarga binarios grandes la primera vez.

**Solución:** Es normal. Los builds siguientes serán más rápidos (usa caché).

### Error de permisos al instalar Wine

**Solución:** Usa GitHub Actions en su lugar (no requiere sudo).

---

## 📚 Comandos de Referencia

### Desarrollo

```bash
# Modo desarrollo con hot reload
pnpm run start          # Terminal 1: Servidor Angular
pnpm run electron       # Terminal 2: Ventana Electron
```

### Construcción

```bash
# Linux únicamente
pnpm run electron:build-linux

# Windows únicamente
pnpm run electron:build-windows

# Linux + Windows
pnpm run electron:build-all

# Build genérico (detecta SO actual)
pnpm run electron:build
```

### Limpieza

```bash
# Eliminar builds anteriores
rm -rf electron-dist/

# Eliminar caché de Electron
rm -rf ~/.cache/electron/
rm -rf ~/.cache/electron-builder/
```

### Testing

```bash
# Probar build de Linux
cd electron-dist/squashfs-root
./frontend

# Verificar archivos incluidos
unzip -l electron-dist/*.AppImage  # Ver contenido (requiere extracción)
```

---

## 🚀 Flujo de Trabajo Completo

### 1. Desarrollo inicial

```bash
# Instalar dependencias
pnpm install

# Desarrollo con hot reload
pnpm run start
pnpm run electron  # en otra terminal
```

### 2. Preparar para distribución

```bash
# Actualizar versión en package.json
nano package.json  # Cambiar "version": "0.0.0" a "1.0.0"

# Construir Angular
pnpm run build

# Construir para plataformas
pnpm run electron:build-linux
pnpm run electron:build-windows
```

### 3. Probar ejecutables

```bash
# Linux
./electron-dist/XQ\ Asis-1.0.0.AppImage

# Windows (con Wine o en PC Windows)
wine electron-dist/XQ\ Asis\ Setup\ 1.0.0.exe
```

### 4. Distribuir

```bash
# Crear release en GitHub
git tag v1.0.0
git push origin v1.0.0

# Subir archivos desde electron-dist/ a GitHub Releases
# O compartir directamente los ejecutables
```

---

## 📊 Tamaños de Archivos

| Plataforma  | Tipo       | Tamaño Aproximado    |
| ----------- | ---------- | -------------------- |
| **Linux**   | AppImage   | ~136 MB              |
| **Linux**   | .deb       | ~135 MB              |
| **Windows** | Instalador | ~170 MB              |
| **Windows** | Portable   | ~150 MB              |
| **Android** | APK        | ~50 MB               |
| **Web**     | PWA        | ~1 MB (sin Electron) |

**¿Por qué Electron es más pesado?**

- Incluye Chromium completo (~100 MB)
- Incluye Node.js (~30 MB)
- Tus archivos de la app (~5-10 MB)

---

## 🔗 Recursos Adicionales

- **Documentación oficial:** https://www.electronjs.org/docs
- **Electron Builder:** https://www.electron.build/
- **Ejemplos:** https://github.com/electron/electron-quick-start
- **Seguridad:** https://www.electronjs.org/docs/latest/tutorial/security
- **Auto updates:** https://www.electron.build/auto-update

---

## 📝 Notas Finales

### Comparación de opciones de distribución

**Electron (Desktop):**

- ✅ Mejor para: Aplicaciones de escritorio profesionales
- ✅ Offline completo
- ❌ Tamaño grande

**PWA (Web):**

- ✅ Mejor para: Acceso rápido multiplataforma
- ✅ Tamaño pequeño
- ❌ Funcionalidad limitada

**Capacitor (Mobile):**

- ✅ Mejor para: Apps móviles nativas
- ✅ Acceso a APIs móviles
- ❌ Solo Android/iOS

**Recomendación:** Usa las tres para cobertura completa:

- Desktop → Electron
- Web → PWA
- Mobile → Capacitor

---

**Documentación creada:** 2 de noviembre de 2025  
**Versión de Electron:** 39.0.0  
**Versión de electron-builder:** 26.0.12  
**Proyecto:** XQ Asis for Rosa Negra
