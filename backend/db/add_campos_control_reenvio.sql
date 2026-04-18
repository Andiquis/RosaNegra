-- =====================================================
-- Migración: Agregar campos de control de reenvío
-- Fecha: 2025-11-19
-- Descripción: Agrega campos para controlar intentos
--              de reenvío de códigos de verificación
-- =====================================================

USE rosa_negra;

-- Agregar columnas para control de reenvío de verificación
ALTER TABLE t_usuarios
ADD COLUMN intentos_reenvio_verificacion INT DEFAULT 0 
  COMMENT 'Contador de intentos de reenvío de código de verificación',
ADD COLUMN ultimo_reenvio_verificacion TIMESTAMP NULL 
  COMMENT 'Fecha del último reenvío de código de verificación',
ADD COLUMN bloqueado_reenvio_hasta TIMESTAMP NULL 
  COMMENT 'Fecha hasta la cual está bloqueado el reenvío (después de 3 intentos)';

-- Verificar que se agregaron correctamente
DESCRIBE t_usuarios;

-- Mostrar usuarios con sus nuevos campos
SELECT 
    id_usuario,
    email_user,
    email_verificado,
    intentos_reenvio_verificacion,
    ultimo_reenvio_verificacion,
    bloqueado_reenvio_hasta
FROM t_usuarios
LIMIT 5;

-- =====================================================
-- ROLLBACK (en caso de necesitar revertir)
-- =====================================================
-- ALTER TABLE t_usuarios
-- DROP COLUMN intentos_reenvio_verificacion,
-- DROP COLUMN ultimo_reenvio_verificacion,
-- DROP COLUMN bloqueado_reenvio_hasta;
