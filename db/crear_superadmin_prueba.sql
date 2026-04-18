-- ==================================================
-- 🚀 Script: Crear Superadmin de Prueba
-- ==================================================
-- Este script crea un superadmin con credenciales conocidas
-- para probar el sistema de aprobación de administradores
-- ==================================================

USE db_xqasis;

-- Verificar si ya existe un superadmin
SELECT 
    u.id_usuario, 
    u.nombre, 
    u.email, 
    r.nombre as rol,
    u.activo,
    u.email_verificado
FROM t_usuarios u
JOIN t_usuarios_roles ur ON u.id_usuario = ur.id_usuario
JOIN t_roles r ON ur.id_rol = r.id_rol
WHERE r.nombre = 'superadmin';

-- Si no hay ninguno, ejecutar lo siguiente:

-- ==================================================
-- PASO 1: Crear usuario superadmin de prueba
-- ==================================================
-- Password: "admin123" (bcrypt hash)
-- Genera tu propio hash en: https://bcrypt-generator.com/
-- O usa este generado con bcrypt rounds=10

INSERT INTO t_usuarios (
    nombre, 
    email, 
    password, 
    telefono,
    activo, 
    email_verificado, 
    fecha_registro
) VALUES (
    'Super Admin Prueba',
    'superadmin@test.com',
    '$2b$10$mN5C8cPNYPCEZK7wEJPHm.yC1JvN0z9z5xKfhV4Y4qxLZ0QOxLx3C', -- Password: admin123
    '999999999',
    1,
    1,
    NOW()
);

-- Obtener el ID del usuario recién creado
SET @user_id = LAST_INSERT_ID();

-- ==================================================
-- PASO 2: Obtener el ID del rol superadmin
-- ==================================================
SELECT @rol_id := id_rol FROM t_roles WHERE nombre = 'superadmin';

-- Verificar que el rol existe
SELECT @rol_id as 'ID del rol superadmin';

-- Si no existe el rol, créalo:
-- INSERT INTO t_roles (nombre, descripcion) VALUES ('superadmin', 'Super Administrador del Sistema');

-- ==================================================
-- PASO 3: Asignar el rol superadmin al usuario
-- ==================================================
INSERT INTO t_usuarios_roles (id_usuario, id_rol) 
VALUES (@user_id, @rol_id);

-- ==================================================
-- PASO 4: Verificar la creación
-- ==================================================
SELECT 
    u.id_usuario,
    u.nombre,
    u.email,
    u.telefono,
    r.nombre as rol,
    u.activo,
    u.email_verificado,
    u.fecha_registro
FROM t_usuarios u
JOIN t_usuarios_roles ur ON u.id_usuario = ur.id_usuario
JOIN t_roles r ON ur.id_rol = r.id_rol
WHERE u.email = 'superadmin@test.com';

-- ==================================================
-- 📋 CREDENCIALES DE PRUEBA
-- ==================================================
-- Email: superadmin@test.com
-- Password: admin123
-- ==================================================

-- ==================================================
-- 🔄 OPCIONAL: Ver todas las solicitudes pendientes
-- ==================================================
SELECT 
    s.id_solicitud,
    s.estado,
    s.token_aprobacion,
    s.fecha_solicitud,
    DATE_ADD(s.fecha_solicitud, INTERVAL 7 DAY) as 'Expira',
    DATEDIFF(DATE_ADD(s.fecha_solicitud, INTERVAL 7 DAY), NOW()) as 'Días restantes',
    u.nombre as 'Solicitante',
    u.email as 'Email Solicitante',
    s.mensaje
FROM t_solicitudes_admin s
JOIN t_usuarios u ON s.id_usuario = u.id_usuario
WHERE s.estado = 'pendiente'
ORDER BY s.fecha_solicitud DESC;

-- ==================================================
-- 🔄 OPCIONAL: Crear una solicitud de prueba manual
-- ==================================================
-- Si quieres crear una solicitud directamente sin pasar por el registro:

/*
-- 1. Crear un usuario que será el admin solicitante
INSERT INTO t_usuarios (
    nombre, 
    email, 
    password, 
    telefono,
    activo, 
    email_verificado, 
    fecha_registro
) VALUES (
    'Admin Test',
    'admin.test@ejemplo.com',
    '$2b$10$mN5C8cPNYPCEZK7wEJPHm.yC1JvN0z9z5xKfhV4Y4qxLZ0QOxLx3C', -- Password: admin123
    '888888888',
    1,
    1,
    NOW()
);

SET @admin_user_id = LAST_INSERT_ID();

-- 2. Crear la solicitud de aprobación
INSERT INTO t_solicitudes_admin (
    id_usuario,
    mensaje,
    estado,
    token_aprobacion,
    fecha_solicitud
) VALUES (
    @admin_user_id,
    'Esta es una solicitud de prueba creada manualmente',
    'pendiente',
    UUID(), -- Genera un token único
    NOW()
);

-- 3. Ver el token generado
SELECT 
    token_aprobacion,
    CONCAT('http://localhost:3000/admin/approve-link/', token_aprobacion) as 'URL de Aprobación'
FROM t_solicitudes_admin 
WHERE id_usuario = @admin_user_id;
*/

-- ==================================================
-- 🧹 LIMPIEZA: Eliminar datos de prueba
-- ==================================================
-- ⚠️ CUIDADO: Esto eliminará el superadmin de prueba
-- Descomenta solo si quieres limpiar después de las pruebas

/*
-- Eliminar rol del usuario
DELETE FROM t_usuarios_roles 
WHERE id_usuario IN (
    SELECT id_usuario FROM t_usuarios WHERE email = 'superadmin@test.com'
);

-- Eliminar el usuario
DELETE FROM t_usuarios WHERE email = 'superadmin@test.com';
*/
