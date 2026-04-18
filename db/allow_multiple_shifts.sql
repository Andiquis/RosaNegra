-- Script para permitir múltiples jornadas por día
-- Elimina la restricción UNIQUE que impide más de un registro por empleado por día

-- Ver las restricciones actuales
SHOW INDEX FROM t_asistencia WHERE Key_name = 'uk_personal_fecha';

-- Eliminar la restricción
ALTER TABLE t_asistencia DROP INDEX uk_personal_fecha;

-- Verificar que se eliminó
SHOW INDEX FROM t_asistencia WHERE Key_name = 'uk_personal_fecha';

-- Confirmar
SELECT 'Restricción eliminada. Ahora se permiten múltiples jornadas por día.' as resultado;
