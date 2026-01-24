-- ========================================
-- SCRIPT DE CONFIGURACIÓN INICIAL (CORREGIDO)
-- GESTIÓN DE ARCHIVOS
-- ========================================

-- 1. ARCHIVOS DE EJEMPLO - IMÁGENES
INSERT INTO "imagenes" (
  nombre, ruta, tipo, tamanio, fecha_creacion, fecha_actualizacion
) VALUES
-- Logo de empresa
('empresa-logo.png', '/uploads/imagenes/empresa-logo.png', 'image/png', 52428, NOW(), NOW()),

-- Logo de sistema
('secuadmin-logo.png', '/uploads/imagenes/secuadmin-logo.png', 'image/png', 73244, NOW(), NOW()),

-- Imagen de perfil por defecto
('default-profile.png', '/uploads/imagenes/default-profile.png', 'image/png', 15360, NOW(), NOW());

-- 2. DOCUMENTOS DE EJEMPLO
INSERT INTO "documentos" (
  nombre, ruta, tipo, tamanio, fecha_creacion, fecha_actualizacion
) VALUES
-- Manual de usuario
('manual-usuario.pdf', '/uploads/documentos/manual-usuario.pdf', 'application/pdf', 1048576, NOW(), NOW()),

-- Términos y condiciones
('terminos-condiciones.pdf', '/uploads/documentos/terminos-condiciones.pdf', 'application/pdf', 524288, NOW(), NOW());

-- 3. VIDEOS DE EJEMPLO
INSERT INTO "videos" (
  nombre, ruta, tipo, tamanio, fecha_creacion, fecha_actualizacion
) VALUES
-- Video tutorial
('tutorial-intro.mp4', '/uploads/videos/tutorial-intro.mp4', 'video/mp4', 10485760, NOW(), NOW());

COMMIT;
