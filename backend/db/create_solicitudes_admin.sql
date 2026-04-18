-- Crear tabla para gestionar solicitudes de administrador
-- Esta tabla almacena todas las solicitudes de usuarios que quieren ser administradores

CREATE TABLE IF NOT EXISTS t_solicitudes_admin (
  id_solicitud BIGINT AUTO_INCREMENT PRIMARY KEY,
  id_usuario BIGINT NOT NULL,
  token_aprobacion VARCHAR(255) NOT NULL UNIQUE,
  mensaje_solicitante TEXT NULL,
  estado ENUM('pendiente', 'aprobado', 'rechazado') DEFAULT 'pendiente',
  fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_respuesta TIMESTAMP NULL,
  aprobado_por BIGINT NULL,
  motivo_rechazo TEXT NULL,
  ip_solicitud VARCHAR(45) NULL,
  user_agent VARCHAR(255) NULL,
  
  INDEX idx_usuario (id_usuario),
  INDEX idx_token (token_aprobacion),
  INDEX idx_estado (estado),
  INDEX idx_fecha_solicitud (fecha_solicitud),
  
  CONSTRAINT fk_solicitud_usuario 
    FOREIGN KEY (id_usuario) 
    REFERENCES t_usuarios(id_usuario) 
    ON DELETE CASCADE,
    
  CONSTRAINT fk_solicitud_aprobador 
    FOREIGN KEY (aprobado_por) 
    REFERENCES t_usuarios(id_usuario) 
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
