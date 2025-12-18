# Isabella's POS - Sistema de Punto de Venta

Sistema completo de punto de venta construido con React, TypeScript, Tailwind CSS y Supabase.

## 🚀 Tecnologías

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + Lucide Icons
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Routing**: React Router DOM

## 📋 Prerequisitos

- Node.js 18+ 
- npm o yarn
- Cuenta de Supabase (gratuita)

## ⚙️ Configuración del Proyecto

### 1. Clonar e Instalar Dependencias

```bash
npm install
```

### 2. Configurar Supabase

#### A. Crear proyecto en Supabase

1. Ve a [https://supabase.com](https://supabase.com)
2. Crea una cuenta o inicia sesión
3. Crea un nuevo proyecto
4. Guarda las credenciales (URL y anon key)

#### B. Ejecutar el Schema SQL

1. En el dashboard de Supabase, ve a **SQL Editor**
2. Crea una nueva query
3. Copia y pega todo el contenido de `database/schema.sql`
4. Ejecuta la query

Esto creará:
- 10 tablas normalizadas
- Índices optimizados
- Triggers automáticos
- Vistas para reportes
- Políticas RLS (deshabilitadas por defecto)

#### C. Configurar Variables de Entorno

1. Copia el archivo de ejemplo:
```bash
cp .env.example .env
```

2. Edita `.env` y agrega tus credenciales:
```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

### 3. Activar la Integración con Supabase

#### A. Reemplazar Contextos

Para activar Supabase, reemplaza los archivos de contexto:

```bash
# AuthContext
mv src/context/AuthContext.tsx src/context/AuthContext.mock.tsx
mv src/context/AuthContext.supabase.tsx src/context/AuthContext.tsx

# DataContext
mv src/context/DataContext.tsx src/context/DataContext.mock.tsx
mv src/context/DataContext.supabase.tsx src/context/DataContext.tsx
```

#### B. Configurar RLS (Opcional pero Recomendado)

En Supabase SQL Editor, ejecuta las políticas RLS según tu necesidad:

```sql
-- Ejemplo: Permitir a usuarios autenticados ver productos
CREATE POLICY "Authenticated users can view products"
ON products FOR SELECT
TO authenticated
USING (active = true);

-- Ejemplo: Solo admins pueden modificar productos
CREATE POLICY "Only admins can modify products"
ON products FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role = 'ADMIN'
  )
);
```

### 4. Crear Usuario Inicial

Ejecuta en Supabase SQL Editor:

```sql
-- Crear usuario admin de prueba
-- Nota: La contraseña debe ser hasheada con bcrypt o usar Supabase Auth
INSERT INTO users (id, full_name, email, role, password_hash, active)
VALUES (
  gen_random_uuid(),
  'Admin Isabella',
  'admin@isabellas.com',
  'ADMIN',
  '', -- Supabase Auth maneja las contraseñas
  true
);
```

O registra un usuario desde la interfaz de la aplicación.

## 🏃 Ejecutar el Proyecto

### Modo Desarrollo

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

### Modo Producción

```bash
npm run build
npm run preview
```

## 📁 Estructura del Proyecto

```
isabella-pos/
├── database/
│   └── schema.sql              # Schema PostgreSQL completo
├── src/
│   ├── components/
│   │   └── Layout.tsx          # Layout principal con sidebar
│   ├── context/
│   │   ├── AuthContext.tsx     # Autenticación (mock o Supabase)
│   │   └── DataContext.tsx     # Gestión de datos (mock o Supabase)
│   ├── lib/
│   │   └── supabase.ts         # Cliente Supabase + helpers
│   ├── pages/
│   │   ├── Dashboard.tsx       # Panel de control
│   │   ├── Products.tsx        # Gestión de productos
│   │   ├── Branches.tsx        # Gestión de sucursales
│   │   ├── Sales.tsx           # Punto de venta
│   │   └── Login.tsx           # Autenticación
│   ├── types/
│   │   └── index.ts            # Interfaces TypeScript
│   └── App.tsx                 # Componente principal
├── .env.example                # Template de variables de entorno
└── package.json
```

## 🎯 Características

### Implementadas

- ✅ Autenticación con Supabase Auth
- ✅ Gestión de productos con variantes
- ✅ Control de inventario en tiempo real
- ✅ Punto de venta (POS)
- ✅ Historial de ventas
- ✅ Dashboard con métricas
- ✅ Sistema de roles (ADMIN/CASHIER)
- ✅ Responsive design
- ✅ Tema personalizado de Isabella's

### Por Implementar

- ⏳ Sesiones de caja
- ⏳ Reportes avanzados
- ⏳ Gestión de clientes
- ⏳ Impresión de tickets
- ⏳ Multi-sucursales completo
- ⏳ Notificaciones en tiempo real

## 🔒 Seguridad

### RLS (Row Level Security)

El schema incluye RLS habilitado en todas las tablas. Configura las políticas según tus necesidades:

```sql
-- Ver políticas actuales
SELECT * FROM pg_policies;

-- Habilitar RLS en una tabla
ALTER TABLE nombre_tabla ENABLE ROW LEVEL SECURITY;

-- Crear política
CREATE POLICY "nombre_politica"
ON nombre_tabla
FOR SELECT
TO authenticated
USING (condicion);
```

### Variables de Entorno

- **Nunca** comitees el archivo `.env` al repositorio
- Usa las variables de entorno del servidor en producción
- Rota las keys periódicamente en Supabase

## 📊 Base de Datos

### Tablas Principales

1. **users** - Usuarios del sistema
2. **products** - Catálogo de productos
3. **product_variants** - Variantes (sabores, tamaños)
4. **inventory** - Stock actual
5. **inventory_movements** - Historial de movimientos
6. **sales** - Ventas realizadas
7. **sale_items** - Items de cada venta
8. **cash_sessions** - Sesiones de caja
9. **cash_movements** - Movimientos de efectivo
10. **customers** - Clientes (opcional)

### Vistas

- `v_inventory_status` - Estado del inventario con detalles
- `v_daily_sales_summary` - Resumen diario de ventas

## 🛠️ Comandos Útiles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview de producción
npm run preview

# Linting
npm run lint

# Type checking
npm run typecheck
```

## 📝 Notas de Desarrollo

### Modo Mock vs Supabase

El proyecto incluye dos versiones de los contextos:

- **Mock** (`.mock.tsx`): Datos en memoria, ideal para desarrollo rápido
- **Supabase** (`.supabase.tsx`): Integración completa con Supabase

Puedes cambiar entre ambos simplemente renombrando los archivos.

### Real-time Updates

Los datos de ventas e inventario se actualizan automáticamente usando Supabase Realtime:

```typescript
const channel = supabase
  .channel('sales_changes')
  .on('postgres_changes', { 
    event: '*', 
    schema: 'public', 
    table: 'sales' 
  }, (payload) => {
    // Actualizar datos
  })
  .subscribe();
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y confidencial.

## 💬 Soporte

Para soporte, contacta a: soporte@isabellas.com

---

**Isabella's POS** - Sistema de Punto de Venta Profesional 
© 2025 Isabella's. Todos los derechos reservados.
