-- Script para crear datos de prueba para el login de empresas/sucursales
-- Ejecutar este script en MySQL después de tener la tabla t_sucursales creada

-- 1. Primero asegúrate de tener una empresa en t_empresas
-- Si no existe, crear una empresa de prueba
INSERT INTO t_empresas (nombre_empresa, email_empresa, telefono_empresa, estado_empresa, aprobada)
VALUES ('Empresa Demo', 'demo@empresa.com', '999888777', 'activa', TRUE)
ON DUPLICATE KEY UPDATE nombre_empresa = nombre_empresa;

-- 2. Obtener el ID de la empresa (reemplazar con el ID correcto)
SET @id_empresa = (SELECT id FROM t_empresas WHERE email_empresa = 'demo@empresa.com' LIMIT 1);

-- 3. Crear una sucursal matriz de prueba
-- Password hasheado con bcrypt para "password123": $2b$10$abcdefghijklmnopqrstuvwxyz12345678901234567890123456
-- Nota: Necesitarás generar un hash real usando bcrypt en Node.js

INSERT INTO t_sucursales (
    codigo_sucursal,
    nombre_sucursal,
    email_sucursal,
    password_sucursal,
    direccion,
    telefono,
    latitud,
    longitud,
    estado_sucursal,
    es_matriz,
    id_empresa,
    primer_cambio_password,
    fecha_creacion
) VALUES (
    'SUC001',                                                                   -- código único
    'Sucursal Centro',                                                          -- nombre
    'centro@rosanegra.com',                                                     -- email
    '$2b$10$YourBcryptHashHere',                                               -- password hasheado (cambiar)
    'Av. Principal 123, Centro, Lima',                                         -- dirección
    '987654321',                                                                -- teléfono
    -12.046374,                                                                 -- latitud
    -77.042793,                                                                 -- longitud
    'activa',                                                                   -- estado
    TRUE,                                                                       -- es matriz
    @id_empresa,                                                                -- id empresa
    FALSE,                                                                      -- primer cambio password
    NOW()                                                                       -- fecha creación
) ON DUPLICATE KEY UPDATE nombre_sucursal = nombre_sucursal;

-- 4. Crear sucursales adicionales (opcional)
INSERT INTO t_sucursales (
    codigo_sucursal,
    nombre_sucursal,
    email_sucursal,
    password_sucursal,
    direccion,
    telefono,
    latitud,
    longitud,
    estado_sucursal,
    es_matriz,
    id_empresa,
    primer_cambio_password,
    fecha_creacion
) VALUES 
(
    'SUC002',
    'Sucursal Norte',
    'norte@rosanegra.com',
    '$2b$10$YourBcryptHashHere',
    'Av. Los Olivos 456, Los Olivos, Lima',
    '987654322',
    -11.983333,
    -77.083333,
    'activa',
    FALSE,
    @id_empresa,
    FALSE,
    NOW()
),
(
    'SUC003',
    'Sucursal Sur',
    'sur@rosanegra.com',
    '$2b$10$YourBcryptHashHere',
    'Av. Surco 789, Surco, Lima',
    '987654323',
    -12.133333,
    -77.016667,
    'activa',
    FALSE,
    @id_empresa,
    FALSE,
    NOW()
) ON DUPLICATE KEY UPDATE nombre_sucursal = nombre_sucursal;

-- 5. Verificar los registros creados
SELECT 
    codigo_sucursal,
    nombre_sucursal,
    email_sucursal,
    estado_sucursal,
    es_matriz,
    id_empresa
FROM t_sucursales
WHERE id_empresa = @id_empresa;

-- ============================================================
-- SCRIPT NODE.JS PARA GENERAR PASSWORDS HASHEADOS
-- ============================================================
/*
// Ejecutar esto en Node.js para generar hashes de bcrypt
const bcrypt = require('bcrypt');

async function generateHash() {
    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    console.log('Hash para "password123":', hash);
}

generateHash();

// O puedes usar este comando en la terminal del backend:
// node -e "const bcrypt = require('bcrypt'); bcrypt.hash('password123', 10).then(hash => console.log(hash));"
*/
