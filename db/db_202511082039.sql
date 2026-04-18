-- ==========================================================
-- Base: db_xqasis (Sistema Integrado de Gestión Empresarial)
-- Charset: utf8mb4 / Collation: utf8mb4_unicode_ci
-- Versión: 2.0 - MEJORADA
-- Generado: 2025-11-08
-- Mejoras: Índices optimizados, validaciones, triggers, auditoría
-- ==========================================================

-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS db_xqasis
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE db_xqasis;

-- ==========================================
-- CONFIGURACIÓN DE BASE DE DATOS
-- ==========================================
SET NAMES utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;
SET collation_connection = utf8mb4_unicode_ci;
SET time_zone = '-05:00'; -- Ajustar según zona horaria de Perú

-- ==========================================
-- 1. ROLES DEL SISTEMA (t_roles)
-- ==========================================
CREATE TABLE IF NOT EXISTS t_roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre_rol VARCHAR(50) UNIQUE NOT NULL,
    estado_rol ENUM('activo','inactivo') DEFAULT 'activo',
    descripcion_rol TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_nombre_rol (nombre_rol),
    INDEX idx_estado_rol (estado_rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Roles del sistema con permisos específicos';

-- Inserción inicial de roles (si no existen)
INSERT IGNORE INTO t_roles (nombre_rol, descripcion_rol, estado_rol) VALUES
('superadmin', 'Acceso total al sistema, incluyendo funciones críticas, auditoría y mantenimiento', 'activo'),
('admin', 'Gestión administrativa del sistema, sin acceso a configuraciones críticas', 'activo'),
('usuario', 'Persona registrada en el sistema, aún sin interacción comercial o compra', 'activo'),
('cliente', 'Usuario que ya realizó al menos una compra o interacción comercial con la empresa', 'activo'),
('cajero', 'Registro de ventas, cobros y emisión de comprobantes', 'inactivo'),
('jefe_caja', 'Supervisión de caja, arqueos y cierres de turno', 'inactivo'),
('tesorero', 'Gestión de fondos, transferencias y conciliaciones bancarias', 'inactivo'),
('contador', 'Registros contables, balances y reportes financieros', 'inactivo'),
('facturador', 'Emisión de facturas y boletas electrónicas', 'inactivo'),
('almacenero', 'Gestión de entradas y salidas de inventario', 'inactivo'),
('jefe_almacen', 'Supervisión de inventarios y reposiciones', 'inactivo'),
('comprador', 'Solicita y gestiona compras a proveedores', 'inactivo'),
('recepcionista_inventario', 'Valida entregas de insumos y productos', 'inactivo'),
('control_calidad', 'Inspección de calidad de insumos o productos recibidos', 'inactivo'),
('vendedor', 'Atiende clientes y procesa ventas directas', 'inactivo'),
('jefe_ventas', 'Supervisión de metas, comisiones y desempeño de ventas', 'inactivo'),
('teleoperador', 'Atiende llamadas, cotizaciones y seguimiento', 'inactivo'),
('asistente_comercial', 'Apoyo en gestión de clientes y prospectos', 'inactivo'),
('community_manager', 'Gestión de redes sociales y publicaciones', 'inactivo'),
('mozo', 'Atiende mesas y toma pedidos de clientes', 'inactivo'),
('bartender', 'Preparación y servicio de bebidas', 'inactivo'),
('chef', 'Responsable de la cocina principal', 'inactivo'),
('cocinero_auxiliar', 'Apoyo en preparación y mise en place', 'inactivo'),
('hostess', 'Recibe clientes y asigna mesas', 'inactivo'),
('delivery', 'Entrega pedidos a domicilio', 'inactivo'),
('repartidor', 'Distribución de pedidos a clientes', 'inactivo'),
('coordinador_ruta', 'Asigna pedidos y planifica rutas de entrega', 'inactivo'),
('operador_logistico', 'Monitorea flota y control de entregas', 'inactivo'),
('jefe_logistica', 'Planificación y supervisión de logística', 'inactivo'),
('guia_turistico', 'Atiende grupos y realiza recorridos', 'inactivo'),
('recepcionista', 'Check-in, check-out y atención de huéspedes', 'inactivo'),
('conserje', 'Asistencia a huéspedes con servicios varios', 'inactivo'),
('agente_reservas', 'Gestión de reservas y paquetes turísticos', 'inactivo'),
('chofer', 'Conduce y transporta clientes', 'inactivo'),
('desarrollador', 'Implementación y mantenimiento de software', 'inactivo'),
('devops', 'Gestión de despliegues y servidores', 'inactivo'),
('seguridad_informatica', 'Monitoreo de accesos y ciberseguridad', 'inactivo'),
('analista_datos', 'Minería de datos, BI y reportes analíticos', 'inactivo'),
('arquitecto_software', 'Define la arquitectura y buenas prácticas técnicas', 'inactivo'),
('qa_tester', 'Pruebas de calidad, automatización y reporte de bugs', 'inactivo'),
('product_owner', 'Define requerimientos y prioridades del producto', 'inactivo'),
('scrum_master', 'Facilita la metodología ágil y remueve impedimentos', 'inactivo'),
('abogado', 'Gestión legal, contratos y asesoría jurídica', 'inactivo'),
('recursos_humanos', 'Gestión de personal, nómina y procesos de RRHH', 'inactivo'),
('reclutador', 'Selección y contratación de personal', 'inactivo'),
('jefe_rrhh', 'Supervisión general del área de recursos humanos', 'inactivo');

-- ==========================================
-- 2. USUARIOS (t_usuarios)
-- ==========================================
CREATE TABLE IF NOT EXISTS t_usuarios (
    id_usuario BIGINT AUTO_INCREMENT PRIMARY KEY,

    -- Identidad
    nombre_user VARCHAR(200) NOT NULL,
    dni_user VARCHAR(20) UNIQUE DEFAULT NULL,
    email_user VARCHAR(255) UNIQUE NOT NULL,
    telefono_user VARCHAR(20) DEFAULT NULL,
    direccion_user TEXT DEFAULT NULL,
    foto_url_user VARCHAR(500) DEFAULT NULL,

    -- Seguridad
    password_user VARCHAR(255) NOT NULL,
    must_change_password BOOLEAN DEFAULT FALSE,
    email_verificado BOOLEAN DEFAULT FALSE,
    intentos_login_fallidos INT DEFAULT 0,
    bloqueado_hasta TIMESTAMP NULL DEFAULT NULL,
    ultimo_login TIMESTAMP NULL DEFAULT NULL,

    -- Recuperación de cuenta
    token_recuperacion VARCHAR(100) DEFAULT NULL,
    token_expiracion TIMESTAMP NULL DEFAULT NULL,

    -- OAuth
    proveedor_oauth ENUM('google', 'facebook', 'apple') DEFAULT NULL,
    sub_oauth VARCHAR(100) UNIQUE DEFAULT NULL,

    -- Estado global
    activo BOOLEAN DEFAULT TRUE,

    -- Auditoría
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    ip_registro VARCHAR(45) DEFAULT NULL,
    user_agent VARCHAR(500) DEFAULT NULL,

    -- Índices optimizados
    INDEX idx_email_user (email_user),
    INDEX idx_dni_user (dni_user),
    INDEX idx_ultimo_login (ultimo_login),
    INDEX idx_fecha_creacion (fecha_creacion),
    INDEX idx_activo_email (activo, email_user),
    INDEX idx_sub_oauth (sub_oauth),
    
    -- Validación de email
    CONSTRAINT chk_email_format CHECK (email_user REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Usuarios del sistema con autenticación multi-factor';

-- ==========================================
-- 3. RELACIÓN USUARIO-ROL (t_usuario_roles)
-- ==========================================
CREATE TABLE IF NOT EXISTS t_usuario_roles (
    id_usuario BIGINT NOT NULL,
    id_rol INT NOT NULL,
    fecha_asignacion_rol DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_revocacion_rol DATETIME DEFAULT NULL,
    estado_asignacion_rol ENUM('activo','inactivo') DEFAULT 'activo',
    asignado_por BIGINT DEFAULT NULL,

    PRIMARY KEY (id_usuario, id_rol),
    CONSTRAINT fk_ur_usuario FOREIGN KEY (id_usuario) REFERENCES t_usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_ur_rol FOREIGN KEY (id_rol) REFERENCES t_roles(id_rol) ON DELETE CASCADE,
    CONSTRAINT fk_ur_asignado_por FOREIGN KEY (asignado_por) REFERENCES t_usuarios(id_usuario) ON DELETE SET NULL,
    
    INDEX idx_estado_asignacion (estado_asignacion_rol),
    INDEX idx_fecha_asignacion (fecha_asignacion_rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Relación muchos a muchos entre usuarios y roles';



-- ==========================================
-- 4. SUPERADMIN (info complementaria)
-- ==========================================
CREATE TABLE IF NOT EXISTS t_superadmin (
    id_superadmin INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario BIGINT NOT NULL UNIQUE,
    login_facial LONGBLOB DEFAULT NULL,
    verificacion_segunda_capa BOOLEAN DEFAULT FALSE,
    auditoria_extendida BOOLEAN DEFAULT TRUE,
    clave_maestra_hash VARCHAR(255) DEFAULT NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_root_usuario FOREIGN KEY (id_usuario) REFERENCES t_usuarios(id_usuario) ON DELETE CASCADE,

    INDEX idx_id_usuario (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Información adicional de seguridad para superadministradores';

-- ==========================================
-- 5. EMPRESAS
-- ==========================================
CREATE TABLE IF NOT EXISTS t_empresas (
    id_empresa BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_usuario BIGINT NOT NULL,
    nombre_empresa VARCHAR(200) NOT NULL,
    ruc_empresa VARCHAR(20) UNIQUE,
    razon_social VARCHAR(300) DEFAULT NULL,
    telefono_empresa VARCHAR(20),
    email_empresa VARCHAR(255),
    direccion_empresa TEXT,
    rubro_empresa VARCHAR(100),
    estado_empresa ENUM('pendiente','aprobada','rechazada','inactiva','suspendida') DEFAULT 'pendiente',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_aprobacion DATETIME DEFAULT NULL,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    logo_url VARCHAR(500) DEFAULT NULL,
    sitio_web VARCHAR(255) DEFAULT NULL,

    CONSTRAINT fk_empresa_usuario FOREIGN KEY (id_usuario) REFERENCES t_usuarios(id_usuario) ON DELETE CASCADE,
    
    INDEX idx_estado_empresa (estado_empresa),
    INDEX idx_nombre_empresa (nombre_empresa),
    INDEX idx_ruc_empresa (ruc_empresa),
    INDEX idx_id_usuario (id_usuario),
    INDEX idx_fecha_registro (fecha_registro),
    
    -- Validación de RUC (Perú: 11 dígitos)
    CONSTRAINT chk_ruc_length CHECK (ruc_empresa IS NULL OR LENGTH(ruc_empresa) = 11)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Empresas registradas en el sistema';

-- ==========================================
-- 6. SUCURSALES
-- ==========================================
CREATE TABLE IF NOT EXISTS t_sucursales (
    id_sucursal BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_empresa BIGINT NOT NULL,
    codigo_sucursal VARCHAR(20) UNIQUE NOT NULL,
    nombre_sucursal VARCHAR(150) NOT NULL,
    direccion_sucursal TEXT,
    telefono_sucursal VARCHAR(20),
    email_sucursal VARCHAR(255),
    ciudad_sucursal VARCHAR(100),
    departamento_sucursal VARCHAR(100),
    pais_sucursal VARCHAR(100) DEFAULT 'Perú',
    latitud DECIMAL(10, 8) DEFAULT NULL,
    longitud DECIMAL(11, 8) DEFAULT NULL,

    -- Credenciales independientes
    password_sucursal VARCHAR(255) NOT NULL,
    primer_cambio_password BOOLEAN DEFAULT TRUE,

    -- Estado y auditoría
    estado_sucursal ENUM('activa','inactiva','bloqueada') DEFAULT 'activa',
    es_matriz BOOLEAN DEFAULT FALSE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_por BIGINT DEFAULT NULL,

    CONSTRAINT fk_sucursal_empresa FOREIGN KEY (id_empresa) REFERENCES t_empresas(id_empresa) ON DELETE CASCADE,
    CONSTRAINT fk_sucursal_creador FOREIGN KEY (creado_por) REFERENCES t_usuarios(id_usuario) ON DELETE SET NULL,
    
    INDEX idx_id_empresa (id_empresa),
    INDEX idx_codigo_sucursal (codigo_sucursal),
    INDEX idx_estado_sucursal (estado_sucursal),
    INDEX idx_ciudad_depto (ciudad_sucursal, departamento_sucursal),
    INDEX idx_empresa_estado (id_empresa, estado_sucursal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Sucursales de cada empresa con credenciales propias';

-- ==========================================
-- 7. PERSONAL (t_personal)
-- IMPORTANTE: Debe crearse ANTES de t_sucursal_personal
-- ==========================================
CREATE TABLE IF NOT EXISTS t_personal (
    id_personal INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario BIGINT NOT NULL,
    id_empresa BIGINT DEFAULT NULL,
    codigo_empleado VARCHAR(20) UNIQUE,
    cargo VARCHAR(100),
    departamento VARCHAR(100) DEFAULT NULL,
    salario DECIMAL(10,2),
    moneda ENUM('PEN','USD','EUR') DEFAULT 'PEN',
    comision_porcentaje DECIMAL(5,2) DEFAULT 0.00,
    turno ENUM('mañana','tarde','noche','rotativo') DEFAULT 'mañana',
    dias_laborales VARCHAR(20) DEFAULT '1,2,3,4,5',
    hora_entrada_programada TIME DEFAULT '09:00:00',
    hora_salida_programada TIME DEFAULT '18:00:00',
    minutos_tolerancia INT DEFAULT 15,
    horario_general VARCHAR(100),
    tipo_contrato ENUM('indefinido','plazo_fijo','locacion','practicas') DEFAULT 'plazo_fijo',
    fecha_contratacion DATE,
    fecha_cese DATE DEFAULT NULL,
    motivo_cese TEXT DEFAULT NULL,
    estado_personal ENUM('activo','inactivo','licencia','suspendido') DEFAULT 'activo',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_personal_usuario FOREIGN KEY (id_usuario) REFERENCES t_usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_personal_empresa FOREIGN KEY (id_empresa) REFERENCES t_empresas(id_empresa) ON DELETE CASCADE,

    INDEX idx_id_usuario (id_usuario),
    INDEX idx_codigo_empleado (codigo_empleado),
    INDEX idx_cargo (cargo),
    INDEX idx_turno (turno),
    INDEX idx_id_empresa (id_empresa),
    INDEX idx_estado_personal (estado_personal),
    INDEX idx_empresa_estado (id_empresa, estado_personal),
    
    -- Validación de salario positivo
    CONSTRAINT chk_salario_positivo CHECK (salario >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Personal y empleados del sistema';

-- ==========================================
-- 8. RELACIÓN SUCURSAL-PERSONAL
-- ==========================================
CREATE TABLE IF NOT EXISTS t_sucursal_personal (
    id_sucursal BIGINT NOT NULL,
    id_personal INT NOT NULL,
    fecha_asignacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_desasignacion DATETIME DEFAULT NULL,
    estado_asignacion ENUM('activo','inactivo') DEFAULT 'activo',
    es_responsable BOOLEAN DEFAULT FALSE,

    PRIMARY KEY (id_sucursal, id_personal),
    CONSTRAINT fk_sp_sucursal FOREIGN KEY (id_sucursal) REFERENCES t_sucursales(id_sucursal) ON DELETE CASCADE,
    CONSTRAINT fk_sp_personal FOREIGN KEY (id_personal) REFERENCES t_personal(id_personal) ON DELETE CASCADE,
    
    INDEX idx_estado_asignacion (estado_asignacion),
    INDEX idx_fecha_asignacion (fecha_asignacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Asignación de personal a sucursales';

-- ==========================================
-- 9. ASISTENCIA Y HORARIOS (t_asistencia)
-- ==========================================
CREATE TABLE IF NOT EXISTS t_asistencia (
    id_asistencia BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_personal INT NOT NULL,
    id_sucursal BIGINT DEFAULT NULL,
    fecha DATE NOT NULL,
    tipo_evento ENUM('asistencia','ausencia','vacacion','permiso','incapacidad','feriado','suspension') DEFAULT 'asistencia',
    hora_entrada_programada TIME DEFAULT NULL,
    hora_salida_programada TIME DEFAULT NULL,
    hora_entrada_real TIME DEFAULT NULL,
    hora_salida_real TIME DEFAULT NULL,
    minutos_tardanza INT DEFAULT 0,
    minutos_extra INT DEFAULT 0,
    horas_trabajadas DECIMAL(4,2) DEFAULT NULL,
    justificacion TEXT DEFAULT NULL,
    observaciones TEXT DEFAULT NULL,
    estado ENUM('programado','presente','tardanza','falta','justificado','aprobado','rechazado') DEFAULT 'programado',
    aprobado_por BIGINT DEFAULT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_asistencia_personal FOREIGN KEY (id_personal) REFERENCES t_personal(id_personal) ON DELETE CASCADE,
    CONSTRAINT fk_asistencia_sucursal FOREIGN KEY (id_sucursal) REFERENCES t_sucursales(id_sucursal) ON DELETE SET NULL,
    CONSTRAINT fk_asistencia_aprobador FOREIGN KEY (aprobado_por) REFERENCES t_usuarios(id_usuario) ON DELETE SET NULL,

    INDEX idx_id_personal (id_personal),
    INDEX idx_fecha (fecha),
    INDEX idx_tipo_evento (tipo_evento),
    INDEX idx_estado (estado),
    INDEX idx_fecha_personal (fecha, id_personal),
    INDEX idx_tardanza (minutos_tardanza),
    INDEX idx_sucursal_fecha (id_sucursal, fecha),
    
    -- Índice único para evitar duplicados
    UNIQUE KEY uk_personal_fecha (id_personal, fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Registro de asistencia y horarios del personal';

-- ==========================================
-- 10. REGLAS / POLÍTICAS DE EMPRESA (t_reglas_empresa)
-- ==========================================
CREATE TABLE IF NOT EXISTS t_reglas_empresa (
    id_regla INT AUTO_INCREMENT PRIMARY KEY,
    id_empresa BIGINT NOT NULL,
    tolerancia_global_minutos INT DEFAULT 10,
    deduccion_por_tardanza DECIMAL(10,2) DEFAULT 0.00,
    deduccion_por_falta DECIMAL(10,2) DEFAULT 0.00,
    max_faltas_mensuales INT DEFAULT 3,
    horas_extras_permitidas INT DEFAULT 10,
    pago_hora_extra_porcentaje DECIMAL(5,2) DEFAULT 25.00,
    dias_vacaciones_anuales INT DEFAULT 30,
    observaciones TEXT DEFAULT NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    modificado_por BIGINT DEFAULT NULL,

    CONSTRAINT fk_regla_empresa FOREIGN KEY (id_empresa) REFERENCES t_empresas(id_empresa) ON DELETE CASCADE,
    CONSTRAINT fk_regla_modificador FOREIGN KEY (modificado_por) REFERENCES t_usuarios(id_usuario) ON DELETE SET NULL,

    INDEX idx_empresa_regla (id_empresa),
    
    -- Validaciones
    CONSTRAINT chk_tolerancia_positiva CHECK (tolerancia_global_minutos >= 0),
    CONSTRAINT chk_deducciones_positivas CHECK (deduccion_por_tardanza >= 0 AND deduccion_por_falta >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Reglas y políticas laborales por empresa';
