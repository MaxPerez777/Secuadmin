-- ========================================
-- SCRIPT DE CONFIGURACIÓN INICIAL (CORREGIDO CON RUTAS)
-- GESTIÓN DE CONFIGURACIÓN
-- ========================================

-- 1. SISTEMA PRINCIPAL (secuAdmin)
INSERT INTO "sistema" (
  nombre, descripcion, version, es_activo, created_at, updated_at, img_sistema
) VALUES (
  'secuAdmin', 
  'Sistema Administrativo y seguridad de Sistemas', 
  '1.0.0', 
  true, 
  NOW(), 
  NOW(),
  'http://localhost:3014/static/uploads/imagenes/secuadmin-logo.png'
);

-- 2. EMPRESA PRINCIPAL
INSERT INTO "empresa" (
  razon_social, ruc, direccion, telefono, correo, logo_url, es_activa, created_at, updated_at
) VALUES (
  'Code Andes Solutions SAC',
  '20123456789',
  'Av. Principal 123, Lima, Lima',
  '999999999',
  'admin@empresa-demo.com',
  'http://localhost:3014/static/uploads/imagenes/empresa-logo.png',
  true,
  NOW(),
  NOW()
);

-- 3. RELACIÓN EMPRESA-SISTEMA
INSERT INTO "empresa_sistema" (
  id_empresa, id_sistema, fecha_inicio, es_activo
) VALUES (
  1, 1, NOW(), true
);

-- 4. MÓDULOS PRINCIPALES (con rutas según pages/)
INSERT INTO "modulos" (
  nombre, descripcion, orden, icono, es_activo, created_at, updated_at
) VALUES
('Dashboard', 'Módulo: Dashboard', 1, 'LayoutDashboard', true, NOW(), NOW()),
('Empresas', 'Módulo: Empresas', 2, 'BriefcaseBusiness', true, NOW(), NOW()),
('Sistemas', 'Módulo: Sistemas', 3, 'Monitor', true, NOW(), NOW()),
('Módulos', 'Módulo: Módulos de Sistemas', 4, 'Grid3X3', true, NOW(), NOW()),
('Opciones', 'Módulo: Opciones de modulos de sistemas', 5, 'Settings', true, NOW(), NOW()),
('Usuarios', 'Módulo: Usuarios', 6, 'UserRound', true, NOW(), NOW()),
('Configuracion', 'Módulo: Configuraciones', 7, 'settings', true, NOW(), NOW());

-- 5. RELACIÓN EMPRESA-SISTEMA-MÓDULO
INSERT INTO "empresa_sistema_modulo" (
  id_empresa, id_sistema, id_modulo, estado, fecha_activacion
) VALUES
-- Dashboard (ruta: /dashboard)
(1, 1, 1, 'ACTIVO', NOW()),
-- Empresas (ruta: /empresas)
(1, 1, 2, 'ACTIVO', NOW()),
-- Sistemas (ruta: /sistemas)
(1, 1, 3, 'ACTIVO', NOW()),
-- Módulos (ruta: /modulos)
(1, 1, 4, 'ACTIVO', NOW()),
-- Opciones (ruta: /opciones)
(1, 1, 5, 'ACTIVO', NOW()),
-- Usuarios (ruta: /usuarios)
(1, 1, 6, 'ACTIVO', NOW()),
-- Login (ruta: /login)
(1, 1, 7, 'ACTIVO', NOW());

-- 6. OPCIONES DETALLADAS (con rutas según pages/)
INSERT INTO "opciones" (
  nombre, descripcion, icono, es_activo, created_at, updated_at
) VALUES
-- Dashboard
('Dashboard Principal', 'Opción del módulo Dashboard', 'LayoutDashboard', true, NOW(), NOW()),

-- Empresas
('Gestión de Empresas', 'Opción del módulo Empresas', 'BriefcaseBusiness', true, NOW(), NOW()),

-- Sistemas
('Gestión de Sistemas', 'Opción del módulo de Sistemas', 'Monitor', true, NOW(), NOW()),

-- Módulos
('Gestión de Módulos', 'Opción del módulo Modulos', 'Grid3X3', true, NOW(), NOW()),

-- Opciones
('Gestión de Opciones', 'Opción del módulo Opciones', 'Settings', true, NOW(), NOW()),

-- Usuarios
('Gestionar Usuarios', 'Opción del módulo Usuarios', 'UserRound', true, NOW(), NOW()),
('Gestionar Configuraciones', 'Opción del módulo Configuracion', 'Settings', true, NOW(), NOW());

-- 7. RELACIÓN EMPRESA-MÓDULO-OPCIÓN (con rutas correctas)
INSERT INTO "empresa_modulo_opcion" (
  id_empresa_sistema_modulo, id_opcion, nombre_alias, ruta, otorgado_en
) VALUES
-- Dashboard (id_modulo = 1, ruta: /dashboard)
(1, 1, 'Dashboard', '/dashboard', NOW()),

-- Empresas (id_modulo = 2, ruta: /empresas)
(2, 2, 'Empresas', '/empresas', NOW()),

-- Sistemas (id_modulo = 3, ruta: /sistemas)
(3, 3, 'Sistemas', '/sistemas', NOW()),

-- Módulos (id_modulo = 4, ruta: /modulos)
(4, 4, 'Módulos', '/modulos', NOW()),

-- Opciones (id_modulo = 5, ruta: /opciones)
(5, 5, 'Opciones', '/opciones', NOW()),

-- Usuarios (id_modulo = 6)
(6, 6, 'Usuarios', '/usuarios', NOW()),
(6, 7, 'Configuracion', '/configuracion', NOW());

COMMIT;
