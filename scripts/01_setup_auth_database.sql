-- ========================================
-- SCRIPT DE CONFIGURACIÓN INICIAL (BÁSICO)
-- SOLO LO ESENCIAL PARA FUNCIONAMIENTO
-- ========================================

-- 1. TIPOS DE DOCUMENTO
INSERT INTO "tipo_documento" (codigo, nombre, descripcion, longitud_max, es_activo, created_at) VALUES
('DNI', 'Documento Nacional de Identidad', 'DNI peruano', 8, true, NOW()),
('CE', 'Carné de Extranjería', 'Carné para extranjeros', 12, true, NOW()),
('PAS', 'Pasaporte', 'Pasaporte', 12, true, NOW()),
('RUC', 'Registro Único de Contribuyente', 'RUC para empresas', 11, true, NOW());

-- 2. TIPOS DE GÉNERO
INSERT INTO "tipo_genero" (codigo, nombre, descripcion, es_activo, created_at) VALUES
('M', 'Masculino', 'Género masculino', true, NOW()),
('F', 'Femenino', 'Género femenino', true, NOW()),
('O', 'Otro', 'Otro género', true, NOW());

-- 3. PERSONA SUPER ADMIN
INSERT INTO "personas" (
  nombre, apellido_paterno, apellido_materno, 
  id_tipo_documento, numero_documento, 
  telefono_principal, direccion, correo_electronico, 
  fecha_nacimiento, id_tipo_genero, created_at, updated_at
) VALUES (
  'Super', 'Admin', 'System',
  1, '12345678',
  '999999999', 'Dirección Principal', 'admin@secuadmin.com',
  '1990-01-01', 1, NOW(), NOW()
);

-- 4. USUARIO SUPER ADMIN
INSERT INTO "usuarios" (
  id_persona, username, password_hash, esta_activo, es_super_admin,
  created_at, updated_at
) VALUES (
  1, 'admin', '$2b$10$YourHashedPasswordHere', true, true,
  NOW(), NOW()
);

COMMIT;
