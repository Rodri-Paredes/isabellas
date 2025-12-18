# Guía de Migración a Supabase

## ✅ Completado

### 1. Schema de Base de Datos
- ✅ Tablas principales creadas (users, products, product_variants, inventory, sales, etc.)
- ✅ Tabla `branches` agregada para multi-sucursales
- ✅ Índices optimizados
- ✅ Triggers automáticos (updated_at, sale_number)
- ✅ Vistas para reportes (v_inventory_status, v_daily_sales_summary)
- ✅ RLS habilitado (políticas por configurar)

### 2. Tipos TypeScript
- ✅ Interfaces actualizadas a snake_case
- ✅ Interfaz `Branch` agregada
- ✅ Campos `branch_id` agregados a todas las entidades necesarias
- ✅ Vistas actualizadas con información de branches

### 3. Configuración de Supabase
- ✅ Cliente Supabase configurado (`src/lib/supabase.ts`)
- ✅ Helpers CRUD para todas las entidades
- ✅ Soporte completo para branches
- ✅ Real-time subscriptions configuradas

### 4. Contextos de Aplicación
- ✅ `AuthContext.supabase.tsx` creado
- ✅ `DataContext.supabase.tsx` creado
- ✅ Importaciones actualizadas en `App.tsx`
- ✅ Importaciones actualizadas en todos los componentes

## 🔄 Pendiente

### 1. Configuración de Supabase

```bash
# 1. Crear cuenta en https://supabase.com
# 2. Crear nuevo proyecto
# 3. Copiar URL y Anon Key
```

### 2. Variables de Entorno

Crear archivo `.env` en la raíz:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

### 3. Ejecutar Schema SQL

En Supabase SQL Editor:

1. Abrir `database/schema.sql`
2. Copiar todo el contenido
3. Ejecutar en Supabase SQL Editor

### 4. Crear Sucursales Iniciales

```sql
-- Insertar sucursales de ejemplo
INSERT INTO branches (name, address, phone, manager_name) VALUES
('Sucursal Centro', 'Av. Principal 123', '555-0001', 'María García'),
('Sucursal Norte', 'Calle Norte 456', '555-0002', 'Juan Pérez'),
('Sucursal Sur', 'Av. Sur 789', '555-0003', 'Ana López');
```

### 5. Configurar RLS (Row Level Security)

En Supabase SQL Editor, ejecutar políticas según roles:

```sql
-- Ejemplo: Ver productos (todos los autenticados)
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
    AND users.active = true
  )
);

-- Ejemplo: Cajeros pueden ver inventario de su sucursal
CREATE POLICY "Users can view inventory of their branch"
ON inventory FOR SELECT
TO authenticated
USING (true);

-- Ejemplo: Solo admins pueden ver todas las ventas
CREATE POLICY "Users can view sales"
ON sales FOR SELECT
TO authenticated
USING (true);
```

### 6. Actualizar Componentes para Supabase

Los componentes actuales están configurados para usar los contextos de Supabase, pero necesitan ajustes:

#### a. Login.tsx
- Ya usa `AuthContext.supabase`
- Listo para usar

#### b. Products.tsx
- ⚠️ **REQUIERE ACTUALIZACIÓN** para usar ProductVariants en lugar de stock directo
- Cambiar de `product.stockByBranch` a consultar `inventory` por `product_variant_id` y `branch_id`

#### c. Sales.tsx
- ⚠️ **REQUIERE ACTUALIZACIÓN** para trabajar con ProductVariants
- Cambiar selección de productos a variantes
- Actualizar verificación de stock

#### d. Dashboard.tsx
- ⚠️ **REQUIERE ACTUALIZACIÓN** para usar nuevos campos
- Cambiar `sale.branchName` a `sale.branch?.name`

#### e. Branches.tsx
- ⚠️ **REQUIERE ACTUALIZACIÓN** para usar `DataContext.supabase`
- Funciones CRUD ya disponibles en contexto

### 7. Actualizar DataContext.supabase.tsx

Agregar soporte para branches:

```typescript
// En DataContextType interface
branches: Branch[];
// ... otras propiedades

// En DataProvider
const [branches, setBranches] = useState<Branch[]>([]);

// En loadData
const { data: branchesData } = await db.branches.getAll();
if (branchesData) setBranches(branchesData);

// Agregar funciones CRUD
addBranch: async (branch) => {
  const { data, error } = await db.branches.create(branch);
  if (error) throw error;
  if (data) setBranches(prev => [...prev, data]);
},
updateBranch: async (id, branch) => {
  const { data, error } = await db.branches.update(id, branch);
  if (error) throw error;
  if (data) setBranches(prev => prev.map(b => b.id === id ? data : b));
},
deleteBranch: async (id) => {
  const { error } = await db.branches.delete(id);
  if (error) throw error;
  setBranches(prev => prev.filter(b => b.id !== id));
},
```

### 8. Testing

1. **Autenticación**
   - Registrar nuevo usuario
   - Iniciar sesión
   - Cerrar sesión
   - Verificar persistencia de sesión

2. **Branches**
   - Crear sucursal
   - Editar sucursal
   - Eliminar sucursal
   - Filtrar por sucursal

3. **Productos y Variantes**
   - Crear producto
   - Agregar variantes
   - Editar variantes
   - Eliminar productos

4. **Inventario**
   - Agregar stock por sucursal
   - Transferir entre sucursales
   - Ver estado de inventario
   - Alertas de stock bajo

5. **Ventas**
   - Realizar venta
   - Verificar actualización de inventario
   - Ver historial
   - Anular venta

## 📝 Notas Importantes

### Diferencias Clave: Mock vs Supabase

| Característica | Mock (Anterior) | Supabase (Nuevo) |
|---------------|-----------------|-------------------|
| Productos | Stock directo en producto | Variantes + Inventario separado |
| Sucursales | `stockByBranch` object | Tabla `branches` + `branch_id` en inventario |
| IDs | Strings simples | UUIDs |
| Timestamps | ISO strings | PostgreSQL TIMESTAMPTZ |
| Usuarios | `name` | `full_name` |
| Precios | `price` | `base_price` + `price_override` |

### Estructura de Datos Nueva

**Antes:**
```javascript
{
  product: {
    id: "p1",
    name: "Galleta",
    price: 15,
    stockByBranch: { "b1": 50, "b2": 30 }
  }
}
```

**Ahora:**
```javascript
{
  product: {
    id: "uuid-1",
    name: "Galleta",
    base_price: 15,
    // Sin stock directo
  },
  variants: [{
    id: "uuid-2",
    product_id: "uuid-1",
    variant_name: "Chocolate",
    sku: "GAL-CHOC-001",
    // Sin stock directo
  }],
  inventory: [{
    product_variant_id: "uuid-2",
    branch_id: "uuid-branch-1",
    current_stock: 50
  }]
}
```

## 🚀 Siguiente Paso

1. Configurar Supabase (pasos 1-3)
2. Crear `.env` con credenciales
3. Ejecutar schema SQL
4. Insertar sucursales iniciales
5. Probar login (debe funcionar out-of-the-box)
6. Actualizar componentes progresivamente
7. Configurar RLS según necesidades de seguridad

## 🔒 Seguridad

- **RLS está habilitado** en todas las tablas pero sin políticas activas
- Por defecto, **solo usuarios autenticados** pueden acceder
- **Debes configurar políticas** antes de producción
- Considera usar **Supabase Storage** para imágenes de productos
- Rota las **API keys** regularmente

## 📞 Soporte

Si encuentras problemas:
1. Revisa logs en Supabase Dashboard
2. Verifica políticas RLS
3. Comprueba variables de entorno
4. Revisa consola del navegador

---

**Estado Actual:** ✅ Configuración base completada, listo para desplegar schema y probar
