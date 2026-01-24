# 📋 **Documentación de Scripts de Configuración Inicial**

## 🎯 **Propósito**

Estos scripts están diseñados para **restaurar o inicializar** la base de datos del sistema **secuAdmin** y los microservicios asociados después de una limpieza completa.

---

## 📁 **Estructura de Scripts**

### **1. `01_setup_auth_database.sql`**
- **Microservicio**: `auth-management-microservices`
- **Propósito**: Configuración de autenticación y autorización
- **Contenido**:
  - ✅ Tipos de documento (DNI, CE, PAS, RUC)
  - ✅ Tipos de género (M, F, O)
  - ✅ Roles del sistema (SUPER_ADMIN, ADMIN, OPERADOR, VISOR)
  - ✅ Usuario Super Admin por defecto
  - ✅ Opciones básicas del sistema

### **2. `02_setup_config_database.sql`**
- **Microservicio**: `ms-config-management-microservices`
- **Propósito**: Configuración del sistema y módulos
- **Contenido**:
  - ✅ Sistema principal (secuAdmin)
  - ✅ Módulos principales (Dashboard, Empresas, etc.)
  - ✅ Opciones detalladas por módulo
  - ✅ Empresa demo
  - ✅ Asociaciones empresa-sistema-módulo-opción

### **3. `03_setup_files_database.sql`**
- **Microservicio**: `ms-files-management-microservices`
- **Propósito**: Gestión de archivos y almacenamiento
- **Contenido**:
  - ✅ Tipos de archivo (IMAGEN, DOCUMENTO, VIDEO, etc.)
  - ✅ Categorías de archivos
  - ✅ Configuración de almacenamiento
  - ✅ Archivos de ejemplo (logos, perfiles)
  - ✅ Permisos de archivos

---

## 🔧 **Instrucciones de Ejecución**

### **Paso 1: Preparar Base de Datos**
```bash
# Conectarse a PostgreSQL y crear bases de datos
psql -U postgres -h localhost

CREATE DATABASE auth_service_db;
CREATE DATABASE config_service_db;
CREATE DATABASE files_service_db;
```

### **Paso 2: Ejecutar Scripts en Orden**
```bash
# 1. Configurar autenticación
psql -U postgres -h localhost -d auth_service_db -f 01_setup_auth_database.sql

# 2. Configurar sistema y módulos
psql -U postgres -h localhost -d config_service_db -f 02_setup_config_database.sql

# 3. Configurar gestión de archivos
psql -U postgres -h localhost -d files_service_db -f 03_setup_files_database.sql
```

---

## 👤 **Usuarios Creados**

### **Super Admin**
- **Usuario**: `admin`
- **Contraseña**: `admin123` (cambiar después del primer login)
- **Email**: `admin@secuadmin.com`
- **Rol**: Super Administrador
- **Acceso**: Total a todos los módulos y opciones

---

## 🏢 **Empresas de Ejemplo**

### **Empresa Demo**
- **Razón Social**: Empresa Demo S.A.C.
- **RUC**: 20123456789
- **Estado**: Activa
- **Módulos asignados**: Todos los módulos principales

---

## 🔐 **Configuración de Seguridad**

### **Cambiar Contraseña por Defecto**
```sql
-- Actualizar contraseña del admin
UPDATE usuarios 
SET contrasena = '$2b$10$NUEVO_HASH_AQUI' 
WHERE usuario = 'admin';
```

### **Generar Hash de Contraseña**
```javascript
// En Node.js
const bcrypt = require('bcrypt');
const hash = bcrypt.hashSync('nueva_contraseña', 10);
console.log(hash);
```

---

## 🌐 **Configuración de URLs**

Los scripts asumen las siguientes URLs base:
- **Archivos**: `http://localhost:3014/static/uploads/`
- **Imágenes**: `http://localhost:3014/static/uploads/imagenes/`

**Ajustar según tu configuración real.**

---

## 📊 **Validación Post-Ejecución**

### **Verificar Tablas Creadas**
```sql
-- Autenticación
SELECT COUNT(*) FROM tipo_documento;
SELECT COUNT(*) FROM usuarios;
SELECT COUNT(*) FROM rol;

-- Configuración
SELECT COUNT(*) FROM sistema;
SELECT COUNT(*) FROM modulos;
SELECT COUNT(*) FROM empresa;

-- Archivos
SELECT COUNT(*) FROM tipo_archivo;
SELECT COUNT(*) FROM archivos;
```

### **Verificar Conexiones**
```sql
-- Empresa-Sistema-Módulo
SELECT es.nombre, s.nombre, m.nombre 
FROM empresa_sistema_modulo esm
JOIN sistema s ON esm.id_sistema = s.id_sistema
JOIN modulos m ON esm.id_modulo = m.id_modulo;
```

---

## ⚠️ **Notas Importantes**

1. **Orden de Ejecución**: Respetar el orden numérico de los scripts
2. **Backups**: Realizar backup antes de ejecutar en producción
3. **Contraseñas**: Cambiar todas las contraseñas por defecto
4. **URLs**: Ajustar las URLs de archivos según tu entorno
5. **Permisos**: Verificar que el usuario de BD tenga los permisos necesarios

---

## 🔄 **Restauración Completa**

Para una restauración completa del sistema:

1. **Limpiar bases de datos** (DROP y CREATE)
2. **Ejecutar scripts en orden** (01 → 02 → 03)
3. **Reiniciar microservicios**
4. **Verificar acceso al sistema**
5. **Configurar variables de entorno**

---

## 📞 **Soporte**

Si encuentras problemas:
1. Verificar que PostgreSQL esté corriendo
2. Revisar logs de los microservicios
3. Validar conexiones de red entre servicios
4. Verificar configuración de CORS

**Con estos scripts, el sistema secuAdmin quedará completamente funcional.**
