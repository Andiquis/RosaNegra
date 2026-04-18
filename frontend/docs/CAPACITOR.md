# 📱 Documentación Capacitor - XQ Asis

## 📋 Índice
1. [Introducción](#introducción)
2. [Instalación Inicial](#instalación-inicial)
3. [Configuración del Proyecto](#configuración-del-proyecto)
4. [Desarrollo](#desarrollo)
5. [Construcción de APK](#construcción-de-apk)
6. [Personalización](#personalización)
7. [Plugins Instalados](#plugins-instalados)
8. [Solución de Problemas](#solución-de-problemas)
9. [Comandos Útiles](#comandos-útiles)

---

## 🎯 Introducción

Capacitor es un framework que permite convertir aplicaciones web en apps nativas para iOS y Android. Este documento detalla cómo se integró Capacitor en el proyecto XQ Asis y cómo continuar usándolo.

### ¿Qué hace Capacitor?
- ✅ Convierte tu app Angular en una app nativa
- ✅ Accede a funcionalidades nativas del dispositivo
- ✅ Mantiene tu código web sin cambios
- ✅ Genera APK/IPA para distribución

---

## 🛠️ Instalación Inicial

### 1. Instalación de Dependencias

```bash
# Instalar Capacitor Core y CLI
pnpm add @capacitor/core @capacitor/cli

# Instalar plataformas
pnpm add @capacitor/android  # Para Android
pnpm add @capacitor/ios      # Para iOS (solo en Mac)

# Instalar plugins adicionales
pnpm add @capacitor/app      # Manejo de ciclo de vida y botón back
```

### 2. Inicialización

```bash
npx cap init "XQ Asis" "com.rosanegra.xqasis" --web-dir="dist/frontend/browser"
```

**Parámetros:**
- `"XQ Asis"`: Nombre de la app
- `"com.rosanegra.xqasis"`: ID único de la app (formato: com.empresa.app)
- `--web-dir="dist/frontend/browser"`: Carpeta donde Angular genera el build

### 3. Agregar Plataforma Android

```bash
npx cap add android
```

Esto crea la carpeta `android/` con el proyecto nativo.

---

## ⚙️ Configuración del Proyecto

### Archivo: `capacitor.config.ts`

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rosanegra.xqasis',
  appName: 'XQ Asis',
  webDir: 'dist/frontend/browser',
  server: {
    androidScheme: 'https'
  }
};

export default config;
```

### Scripts en `package.json`

```json
{
  "scripts": {
    "start": "ng serve --host 0.0.0.0",
    "build": "ng build",
    "cap:sync": "npm run build && npx cap sync",
    "cap:android": "npm run build && npx cap sync android && npx cap open android",
    "cap:ios": "npm run build && npx cap sync ios && npx cap open ios"
  }
}
```

### Configuración del Botón Back (Android)

**Archivo:** `src/app/app.ts`

```typescript
import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { App as CapacitorApp } from '@capacitor/app';
import { Location } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly title = signal('frontend');
  private router = inject(Router);
  private location = inject(Location);

  ngOnInit() {
    // Interceptar el botón back de Android
    CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      // Si hay historial de navegación, retroceder
      if (canGoBack) {
        this.location.back();
      } else {
        // Si estamos en la ruta principal, salir de la app
        if (this.router.url === '/' || this.router.url === '/prelogin') {
          CapacitorApp.exitApp();
        } else {
          // Si no es la ruta principal, ir al home
          this.router.navigate(['/']);
        }
      }
    });
  }
}
```

**Comportamiento:**
- ✅ En rutas internas → Navega hacia atrás
- ✅ En home/prelogin → Cierra la app
- ✅ Sin historial → Va al home

---

## 🚀 Desarrollo

### Desarrollo Web (Navegador)

```bash
pnpm start
```

Accede desde:
- PC: `http://localhost:4200`
- Red local: `http://192.168.1.50:4200`

### Desarrollo con Live Reload (Móvil)

1. Inicia el servidor Angular:
```bash
pnpm start
```

2. Edita `capacitor.config.ts`:
```typescript
const config: CapacitorConfig = {
  appId: 'com.rosanegra.xqasis',
  appName: 'XQ Asis',
  webDir: 'dist/frontend/browser',
  server: {
    url: 'http://192.168.1.50:4200', // Tu IP local
    cleartext: true
  }
};
```

3. Sincroniza y abre en Android Studio:
```bash
npx cap sync android
npx cap open android
```

4. En Android Studio, presiona "Run" ▶️

La app en el celular se recargará automáticamente al hacer cambios.

**IMPORTANTE:** Elimina la configuración `server.url` antes de hacer un build de producción.

---

## 📦 Construcción de APK

### Requisitos Previos

#### Java JDK 21
```bash
# Instalar
sudo apt install openjdk-21-jdk-headless -y

# Verificar
java -version

# Configurar
sudo update-alternatives --config java
sudo update-alternatives --config javac
```

#### Android SDK (sin Android Studio)
```bash
# Descargar Command Line Tools
mkdir -p ~/Android/cmdline-tools
cd ~/Android/cmdline-tools
wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip

# Descomprimir
unzip commandlinetools-linux-11076708_latest.zip
mkdir latest
mv cmdline-tools/* latest/
rmdir cmdline-tools

# Configurar variables de entorno
echo 'export ANDROID_HOME=$HOME/Android' >> ~/.zshrc
echo 'export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools' >> ~/.zshrc
source ~/.zshrc

# Instalar paquetes necesarios
sdkmanager --install "platform-tools" "platforms;android-34" "build-tools;34.0.0"
```

### Proceso de Construcción

#### 1. Build de Producción

```bash
# Construir Angular
pnpm run build
```

Genera archivos optimizados en: `dist/frontend/browser/`

#### 2. Sincronizar con Capacitor

```bash
# Copiar archivos al proyecto Android
npx cap sync android
```

Esto:
- Copia el build a `android/app/src/main/assets/public/`
- Actualiza plugins de Capacitor
- Genera configuración en Android

#### 3. Compilar APK

```bash
# Debug APK (para pruebas)
cd android
./gradlew assembleDebug
```

**Ubicación del APK:**
```
android/app/build/outputs/apk/debug/app-debug.apk
```

#### 4. APK de Producción (Firmado)

```bash
cd android
./gradlew assembleRelease
```

**Ubicación:**
```
android/app/build/outputs/apk/release/app-release-unsigned.apk
```

#### 5. Bundle para Play Store (AAB)

```bash
cd android
./gradlew bundleRelease
```

**Ubicación:**
```
android/app/build/outputs/bundle/release/app-release.aab
```

### Script Todo-en-Uno

```bash
# Desde la raíz del proyecto frontend
pnpm run build && npx cap sync android && cd android && ./gradlew assembleDebug
```

O usar el script del package.json:
```bash
pnpm run cap:sync
```

---

## 🎨 Personalización

### Icono de la App

1. Crea tu icono (1024x1024 px, PNG)
2. Genera todos los tamaños:
   - Usa: https://icon.kitchen/
   - O: https://apetools.webprofusion.com/app/#/tools/imagegorilla

3. Reemplaza en:
```
android/app/src/main/res/
├── mipmap-hdpi/ic_launcher.png
├── mipmap-mdpi/ic_launcher.png
├── mipmap-xhdpi/ic_launcher.png
├── mipmap-xxhdpi/ic_launcher.png
└── mipmap-xxxhdpi/ic_launcher.png
```

### Splash Screen

**Archivo:** `android/app/src/main/res/values/styles.xml`

```xml
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">#0a0a0a</item>
    </style>
</resources>
```

### Nombre de la App

**Archivo:** `android/app/src/main/res/values/strings.xml`

```xml
<resources>
    <string name="app_name">XQ Asis</string>
    <string name="title_activity_main">XQ Asis</string>
</resources>
```

### Configuración de Build

**Archivo:** `android/app/build.gradle`

```gradle
android {
    namespace "com.rosanegra.xqasis"
    compileSdk 34
    
    defaultConfig {
        applicationId "com.rosanegra.xqasis"
        minSdk 22
        targetSdk 34
        versionCode 1
        versionName "1.0.0"
    }
}
```

**Incrementar versión:**
- `versionCode`: Número entero (incrementa en cada release)
- `versionName`: Versión legible (ejemplo: "1.0.0", "1.1.0", etc.)

---

## 🔌 Plugins Instalados

### @capacitor/app

Plugin para manejar el ciclo de vida de la app.

**Instalación:**
```bash
pnpm add @capacitor/app
```

**Uso:**
```typescript
import { App } from '@capacitor/app';

// Escuchar botón back
App.addListener('backButton', ({ canGoBack }) => {
  if (canGoBack) {
    window.history.back();
  } else {
    App.exitApp();
  }
});

// Estado de la app
App.addListener('appStateChange', ({ isActive }) => {
  console.log('App state changed. Is active?', isActive);
});

// Salir de la app
App.exitApp();
```

### Plugins Adicionales Útiles

```bash
# Cámara
pnpm add @capacitor/camera

# Sistema de archivos
pnpm add @capacitor/filesystem

# Geolocalización
pnpm add @capacitor/geolocation

# Notificaciones push
pnpm add @capacitor/push-notifications

# Almacenamiento local
pnpm add @capacitor/preferences

# Compartir contenido
pnpm add @capacitor/share

# Red/Conectividad
pnpm add @capacitor/network

# Teclado
pnpm add @capacitor/keyboard
```

**Ejemplo de uso:**
```typescript
import { Camera, CameraResultType } from '@capacitor/camera';

async takePicture() {
  const image = await Camera.getPhoto({
    quality: 90,
    allowEditing: false,
    resultType: CameraResultType.Uri
  });
  
  const imageUrl = image.webPath;
}
```

---

## 🐛 Solución de Problemas

### Error: "SDK location not found"

**Solución:**
```bash
# Configurar ANDROID_HOME
export ANDROID_HOME=$HOME/Android
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools
```

### Error: "invalid source release: 21"

**Solución:**
```bash
# Instalar Java 21
sudo apt install openjdk-21-jdk-headless -y

# Configurar como predeterminado
sudo update-alternatives --config java
sudo update-alternatives --config javac
```

### Error: Build Budget Exceeded

**Solución:**
Editar `angular.json`:
```json
"budgets": [
  {
    "type": "anyComponentStyle",
    "maximumWarning": "21kB",
    "maximumError": "25kB"
  }
]
```

### App no sincroniza cambios

```bash
# Limpiar cache
rm -rf android/.gradle
rm -rf android/app/build

# Reconstruir
pnpm run build
npx cap sync android --force
```

### Botón back no funciona

Verifica que `@capacitor/app` esté instalado:
```bash
pnpm add @capacitor/app
npx cap sync android
```

### Error de permisos en Gradle

```bash
# Dar permisos de ejecución
chmod +x android/gradlew
```

---

## 📝 Comandos Útiles

### Desarrollo

```bash
# Iniciar servidor de desarrollo
pnpm start

# Build de producción
pnpm run build

# Ver en navegador
pnpm start
# Abrir: http://localhost:4200
```

### Capacitor

```bash
# Sincronizar todos los cambios
npx cap sync

# Sincronizar solo Android
npx cap sync android

# Abrir Android Studio
npx cap open android

# Ver plugins instalados
npx cap ls

# Actualizar Capacitor
pnpm update @capacitor/core @capacitor/cli @capacitor/android
```

### Android

```bash
# Compilar APK debug
cd android && ./gradlew assembleDebug

# Compilar APK release
cd android && ./gradlew assembleRelease

# Limpiar build
cd android && ./gradlew clean

# Ver tareas disponibles
cd android && ./gradlew tasks

# Build con logs detallados
cd android && ./gradlew assembleDebug --stacktrace --info
```

### Instalación en Dispositivo

```bash
# Conectar celular por USB y habilitar "Depuración USB"

# Verificar dispositivo conectado
adb devices

# Instalar APK
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Desinstalar
adb uninstall com.rosanegra.xqasis

# Ver logs en tiempo real
adb logcat | grep -i "XQ Asis"
```

---

## 🚀 Flujo de Trabajo Completo

### 1. Desarrollo Diario

```bash
# Terminal 1: Servidor Angular
pnpm start

# Desarrollar en el navegador
# http://localhost:4200
```

### 2. Prueba en Móvil (Con Live Reload)

```bash
# 1. Configurar IP en capacitor.config.ts
server: {
  url: 'http://192.168.1.50:4200',
  cleartext: true
}

# 2. Sincronizar
npx cap sync android

# 3. Abrir Android Studio y ejecutar
npx cap open android
```

### 3. Build Final para Distribución

```bash
# 1. Remover configuración de desarrollo
# En capacitor.config.ts, eliminar server.url

# 2. Build de producción
pnpm run build

# 3. Sincronizar
npx cap sync android

# 4. Compilar APK
cd android && ./gradlew assembleRelease

# 5. APK está en:
# android/app/build/outputs/apk/release/app-release-unsigned.apk
```

### 4. Publicar en Play Store

```bash
# Generar bundle firmado
cd android && ./gradlew bundleRelease

# El AAB está en:
# android/app/build/outputs/bundle/release/app-release.aab

# Subir a Google Play Console
# https://play.google.com/console
```

---

## 📚 Recursos Adicionales

### Documentación Oficial
- [Capacitor Docs](https://capacitorjs.com/docs)
- [Capacitor Plugins](https://capacitorjs.com/docs/plugins)
- [Angular con Capacitor](https://capacitorjs.com/docs/getting-started/angular)

### Herramientas
- [Icon Kitchen](https://icon.kitchen/) - Generador de iconos
- [Ape Tools](https://apetools.webprofusion.com/app/#/tools/imagegorilla) - Splash screens
- [Android Asset Studio](https://romannurik.github.io/AndroidAssetStudio/) - Assets Android

### Comunidad
- [Ionic Forum](https://forum.ionicframework.com/)
- [Capacitor GitHub](https://github.com/ionic-team/capacitor)

---

## ✅ Checklist de Release

Antes de publicar una nueva versión:

- [ ] Probar en navegador
- [ ] Probar en dispositivo Android
- [ ] Actualizar `versionCode` y `versionName` en `build.gradle`
- [ ] Build de producción sin errores
- [ ] APK firmado correctamente
- [ ] Iconos y splash screen actualizados
- [ ] Remover configuraciones de desarrollo (server.url)
- [ ] Probar instalación limpia en dispositivo
- [ ] Verificar funcionamiento del botón back
- [ ] Probar navegación completa
- [ ] Documentar cambios en CHANGELOG.md

---

**Última actualización:** 2 de noviembre de 2025
**Versión:** 1.0.0
**Proyecto:** XQ Asis by Rosa Negra
