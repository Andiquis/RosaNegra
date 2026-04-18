-- Script para vaciar la tabla de asistencias
-- Ejecutar con precaución - elimina todos los registros

-- Opción 1: DELETE (mantiene auto_increment)
DELETE FROM t_asistencia;

-- Opción 2: TRUNCATE (resetea auto_increment, más rápido)
-- TRUNCATE TABLE t_asistencia;

-- Verificar que está vacía
SELECT COUNT(*) as registros_restantes FROM t_asistencia;
