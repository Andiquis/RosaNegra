# 🚀 Guía Rápida: Probar Sistema de Aprobación

## ⚠️ Problema Actual

El token `40cb5510-641d-45fd-8710-28aed824412d` está devolviendo **404 Not Found**, lo que significa:

- ❌ Ya fue aprobado/rechazado
- ❌ Ha expirado (más de 7 días)
- ❌ No existe en la base de datos

## ✅ Solución: Registrar Nuevo Administrador

### Paso 1: Abre la Página de Registro

```
http://localhost:4200/register/admin
```

### Paso 2: Completa el Formulario

- **Nombre:** Admin Test
- **Email:** admin.test@ejemplo.com (usa un email nuevo)
- **Teléfono:** 999888777
- **Contraseña:** password123
- **Confirmar Contraseña:** password123
- **Mensaje:** Esta es una solicitud de prueba para verificar el sistema de aprobación de administradores

### Paso 3: Verifica el Email

1. Se abrirá un modal con un campo para el código de 6 dígitos
2. **Busca el código en los logs del backend** o en tu email si tienes configurado SMTP
3. Ingresa el código en el modal
4. Haz clic en "Verificar"

**En la consola del backend verás:**

```
📧 Código de verificación: 123456
```

### Paso 4: Revisa el Email del Superadmin

Después de verificar el email, se envía un email a todos los superadmins.

**Opciones para ver el email:**

#### Opción A: Logs del Backend (Ethereal)

Busca en los logs algo como:

```
✅ Email de solicitud de admin enviado a superadmin@ejemplo.com
Preview URL: https://ethereal.email/message/xxxxx
```

Abre esa URL en tu navegador para ver el email.

#### Opción B: Revisa tu Bandeja si Tienes SMTP Configurado

Si configuraste Gmail u otro SMTP, revisa la bandeja del superadmin.

### Paso 5: Haz Clic en "Aprobar"

En el email del superadmin, haz clic en el botón **"✅ Aprobar Solicitud"**

**Lo que debería pasar:**

```
1. Click en email → http://localhost:3000/admin/approve-link/{NUEVO_TOKEN}
2. Backend verifica sesión → No hay sesión
3. Redirige a → http://localhost:4200/superadmin-approval-login?action=approve&token={NUEVO_TOKEN}
4. Muestra página de login dorada 👑
5. Inicias sesión como superadmin
6. Redirige a → http://localhost:4200/superadmin/approve-request/{NUEVO_TOKEN}
7. Carga información de la solicitud ✅
8. Muestra botones de Aprobar/Rechazar
```

## 🔍 Verificar Estado de un Token Viejo

Si quieres saber qué pasó con el token viejo, puedes hacer:

```bash
# Desde el backend, conectarte a MySQL
mysql -u root -p

# Seleccionar la base de datos
USE db_xqasis;

# Ver la solicitud
SELECT * FROM t_solicitudes_admin WHERE token_aprobacion = '40cb5510-641d-45fd-8710-28aed824412d';

# Ver todas las solicitudes pendientes
SELECT id_solicitud, estado, fecha_solicitud, fecha_respuesta
FROM t_solicitudes_admin
ORDER BY fecha_solicitud DESC
LIMIT 10;
```

## 📋 Credenciales de Superadmin

Para el login, necesitas credenciales de un superadmin existente.

**Verifica si tienes uno:**

```sql
SELECT u.id_usuario, u.nombre, u.email, r.nombre as rol
FROM t_usuarios u
JOIN t_usuarios_roles ur ON u.id_usuario = ur.id_usuario
JOIN t_roles r ON ur.id_rol = r.id_rol
WHERE r.nombre = 'superadmin';
```

**Si no tienes, crea uno manualmente:**

```sql
-- 1. Crear usuario (ajusta el password hash)
INSERT INTO t_usuarios (nombre, email, password, activo, email_verificado, fecha_registro)
VALUES ('Super Admin', 'super@admin.com', '$2b$10$...', 1, 1, NOW());

-- 2. Obtener el ID del usuario recién creado
SET @user_id = LAST_INSERT_ID();

-- 3. Obtener el ID del rol superadmin
SELECT @rol_id := id_rol FROM t_roles WHERE nombre = 'superadmin';

-- 4. Asignar el rol
INSERT INTO t_usuarios_roles (id_usuario, id_rol) VALUES (@user_id, @rol_id);
```

O mejor, **usa el endpoint de registro** si existe y luego actualiza manualmente en la BD.

## 🎯 Checklist de Prueba

- [ ] Reiniciar backend y frontend
- [ ] Registrar nuevo administrador
- [ ] Verificar email con código de 6 dígitos
- [ ] Revisar email de superadmin (logs o bandeja)
- [ ] Copiar URL del botón "Aprobar"
- [ ] Abrir URL en el navegador
- [ ] Verificar que muestre login dorado con badge verde
- [ ] Iniciar sesión con credenciales de superadmin
- [ ] Verificar que cargue información de la solicitud
- [ ] Aprobar o rechazar la solicitud
- [ ] Verificar que muestre mensaje de éxito
- [ ] Verificar que redirija al dashboard

## 🐛 Problemas Comunes

### Error 404 después del login

- **Causa:** El token ya fue usado o expiró
- **Solución:** Registrar nuevo admin

### Error 403 Forbidden

- **Causa:** No eres superadmin
- **Solución:** Verificar rol en la base de datos

### Email no llega

- **Causa:** SMTP no configurado
- **Solución:** Revisar logs del backend para ver URL de Ethereal

### Token expirado

- **Causa:** Más de 7 días desde la solicitud
- **Solución:** Registrar nuevo admin

## 📝 Notas Importantes

1. **Emails antiguos NO funcionarán** si fueron generados antes de los últimos cambios
2. **Cada token solo puede usarse una vez** para aprobar o rechazar
3. **Los tokens expiran en 7 días**
4. **Solo superadmins pueden aprobar solicitudes**
5. **Después de aprobar, el nuevo admin puede iniciar sesión**

---

**¿Necesitas ayuda?** Comparte:

- Los logs de la consola del navegador (F12)
- Los logs del backend
- El resultado de las consultas SQL si las ejecutaste
