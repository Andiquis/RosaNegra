-- =====================================================
-- Script para agregar codigo_de_invitacion a t_usuarios
-- Fecha: 2025-12-04
-- =====================================================

USE `db_xqasis`;

-- Agregar columna codigo_de_invitacion
ALTER TABLE `t_usuarios` 
ADD COLUMN `codigo_de_invitacion` VARCHAR(50) NULL DEFAULT NULL 
COMMENT 'Código de invitación de la empresa para registrarse'
AFTER `user_agent`;

-- Agregar índice para codigo_de_invitacion
ALTER TABLE `t_usuarios` 
ADD INDEX `idx_codigo_invitacion` (`codigo_de_invitacion` ASC) VISIBLE;

-- Verificar que la columna se agregó correctamente
DESCRIBE `t_usuarios`;
