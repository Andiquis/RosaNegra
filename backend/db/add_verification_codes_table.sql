-- ==========================================
-- TABLA: Códigos de Verificación
-- Descripción: Almacena códigos de verificación para registro y recuperación
-- Fecha: 2025-11-08
-- ==========================================

CREATE TABLE IF NOT EXISTS t_verification_codes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    code VARCHAR(6) NOT NULL,
    email VARCHAR(255) NOT NULL,
    type ENUM('registro', 'recuperacion') DEFAULT 'registro',
    usado BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_verification_user FOREIGN KEY (user_id) REFERENCES t_usuarios(id_usuario) ON DELETE CASCADE,
    
    INDEX idx_user_code (user_id, code),
    INDEX idx_expiration (expires_at),
    INDEX idx_email_type (email, type, usado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Códigos de verificación por email';

-- Insertar un código de prueba (opcional, para testing)
-- INSERT INTO t_verification_codes (user_id, code, email, type, usado, expires_at)
-- VALUES (1, '123456', 'test@example.com', 'registro', FALSE, DATE_ADD(NOW(), INTERVAL 10 MINUTE));
