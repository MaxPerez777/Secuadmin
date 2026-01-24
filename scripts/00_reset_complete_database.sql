-- ========================================
-- SCRIPT DE LIMPIEZA COMPLETA (CORREGIDO)
-- ELIMINA TODAS LAS TABLAS DE LOS 3 MICROSERVICIOS
-- SEGÚN ESQUEMAS PRISMA REALES
-- ========================================

-- ADVERTENCIA: ESTE SCRIPT ELIMINARÁ TODOS LOS DATOS
-- USAR SOLO PARA RESTAURACIÓN COMPLETA

-- 1. LIMPIAR MICROSERVICIO DE ARCHIVOS (ms-files-management-microservices)
DROP TABLE IF EXISTS "imagenes" CASCADE;
DROP TABLE IF EXISTS "videos" CASCADE;
DROP TABLE IF EXISTS "documentos" CASCADE;

-- 2. LIMPIAR MICROSERVICIO DE CONFIGURACIÓN (ms-config-management-microservices)
DROP TABLE IF EXISTS "empresa_modulo_opcion" CASCADE;
DROP TABLE IF EXISTS "empresa_sistema_modulo" CASCADE;
DROP TABLE IF EXISTS "empresa_sistema" CASCADE;
DROP TABLE IF EXISTS "opciones" CASCADE;
DROP TABLE IF EXISTS "modulos" CASCADE;
DROP TABLE IF EXISTS "sistema" CASCADE;
DROP TABLE IF EXISTS "empresa" CASCADE;

-- 3. LIMPIAR MICROSERVICIO DE AUTENTICACIÓN (auth-management-microservices)
-- Tablas opcionales que pueden no existir
DROP TABLE IF EXISTS "usuario_opciones" CASCADE;
DROP TABLE IF EXISTS "usuario_empresa_rol" CASCADE;
DROP TABLE IF EXISTS "usuarios" CASCADE;
DROP TABLE IF EXISTS "roles" CASCADE;
DROP TABLE IF EXISTS "personas" CASCADE;
DROP TABLE IF EXISTS "tipo_genero" CASCADE;
DROP TABLE IF EXISTS "tipo_documento" CASCADE;

-- 4. LIMPIAR SECUENCIAS (según Prisma schemas)
-- Auth Service
DROP SEQUENCE IF EXISTS "tipo_documento_id_tipo_documento_seq" CASCADE;
DROP SEQUENCE IF EXISTS "tipo_genero_id_tipo_genero_seq" CASCADE;
DROP SEQUENCE IF EXISTS "personas_id_persona_seq" CASCADE;
DROP SEQUENCE IF EXISTS "roles_id_rol_seq" CASCADE;
DROP SEQUENCE IF EXISTS "usuarios_id_usuario_seq" CASCADE;
DROP SEQUENCE IF EXISTS "usuario_empresa_rol_id_seq" CASCADE;
DROP SEQUENCE IF EXISTS "usuario_opciones_id_seq" CASCADE;

-- Config Service
DROP SEQUENCE IF EXISTS "empresa_id_empresa_seq" CASCADE;
DROP SEQUENCE IF EXISTS "sistema_id_sistema_seq" CASCADE;
DROP SEQUENCE IF EXISTS "modulos_id_modulo_seq" CASCADE;
DROP SEQUENCE IF EXISTS "opciones_id_opcion_seq" CASCADE;
DROP SEQUENCE IF EXISTS "empresa_sistema_id_seq" CASCADE;
DROP SEQUENCE IF EXISTS "empresa_sistema_modulo_id_empresa_sistema_modulo_seq" CASCADE;
DROP SEQUENCE IF EXISTS "empresa_modulo_opcion_id_empresa_modulo_opcion_seq" CASCADE;

-- Files Service
DROP SEQUENCE IF EXISTS "imagenes_id_imagen_seq" CASCADE;
DROP SEQUENCE IF EXISTS "videos_id_video_seq" CASCADE;
DROP SEQUENCE IF EXISTS "documentos_id_documento_seq" CASCADE;

-- 5. REINICIAR CONTADORES
-- (Las secuencias se reiniciarán automáticamente al crear las tablas)

-- 6. CONFIRMACIÓN
DO $$
BEGIN
    RAISE NOTICE '=== LIMPIEZA COMPLETA REALIZADA ===';
    RAISE NOTICE 'Todos los datos han sido eliminados';
    RAISE NOTICE 'Esquemas limpiados según Prisma schemas';
    RAISE NOTICE 'Ejecutar scripts 01, 02 y 03 para restaurar';
    RAISE NOTICE '====================================';
END $$;

COMMIT;
