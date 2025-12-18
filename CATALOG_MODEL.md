# 📊 MODELO DE DATOS - ISABELLA'S POS

## 🎯 Arquitectura del Sistema

El catálogo de Isabella's está diseñado para soportar:
- ✅ Productos con **múltiples presentaciones**
- ✅ **Selección combinada** de sabores
- ✅ **Recargos automáticos** por sabor premium
- ✅ **Validaciones de negocio** específicas
- ✅ Productos **estacionales/limitados**
- ✅ Productos **simples y compuestos**

---

## 📐 Estructura de Datos

### 1. **Category** (Categoría)
```typescript
interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  seasonal?: boolean;      // True para categorías temporales
  seasonName?: string;     // Ej: "Navidad 2025"
}
```

**Categorías definidas:**
- `COOKIES` - Galletas personalizables
- `POSTRES` - Productos individuales
- `BEBIDAS` - Bebidas
- `MERCH` - Merchandising
- `CHRISTMAS 2025 | LIMITED EDITION` - Productos temporales

---

### 2. **Flavor** (Sabor)
```typescript
interface Flavor {
  id: string;
  name: string;
  surcharge: number;       // Recargo en Bs. (0 si no tiene)
  available: boolean;
  seasonal?: boolean;      // Para sabores semanales/temporales
}
```

**Ejemplo:**
```typescript
{
  id: 'filled-selva-negra',
  name: 'Selva negra',
  surcharge: 1,            // +Bs. 1 por unidad
  available: true
}
```

---

### 3. **Presentation** (Presentación)
```typescript
interface Presentation {
  id: string;
  quantity: number;        // Cantidad de cookies
  basePrice: number;       // Precio base en Bs.
  name: string;
  classicCount?: number;   // Solo para Cookie Mix
  filledCount?: number;    // Solo para Cookie Mix
}
```

**Presentaciones estándar:**
- 4 cookies → Bs. 28
- 6 cookies → Bs. 40
- 12 cookies → Bs. 75

**Cookie Mix:**
- 4 cookies → 2 clásicas + 2 rellenas
- 6 cookies → 3 clásicas + 3 rellenas
- 12 cookies → 6 clásicas + 6 rellenas

---

### 4. **ProductTemplate** (Producto)
```typescript
interface ProductTemplate {
  id: string;
  name: string;
  categoryId: string;
  type: 'CUSTOMIZABLE' | 'FIXED' | 'COMBO';
  presentations?: Presentation[];  // Para productos personalizables
  flavors?: Flavor[];              // Sabores disponibles
  fixedPrice?: number;             // Para productos simples
  description?: string;
  image?: string;
  seasonal?: boolean;
}
```

**Tipos de productos:**

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| `CUSTOMIZABLE` | Cliente elige sabores libremente | Cookies Clásicas |
| `COMBO` | Combinación de 2 tipos de cookies | Cookie Mix |
| `FIXED` | Precio fijo, sin personalización | Mini cake |

---

## 🔢 Lógica de Cálculo de Precios

### Fórmula General:
```
TOTAL = PRECIO_BASE + SUMA(recargo_sabor × cantidad_sabor)
```

### Ejemplo Real:

**Pedido:** 6 Cookies Rellenas
- 2x Tiramisú (sin recargo)
- 2x Selva negra (+Bs. 1 c/u)
- 2x Oreo crunch (+Bs. 1 c/u)

**Cálculo:**
```
Precio base:    Bs. 40
Recargos:       (2 × Bs. 1) + (2 × Bs. 1) = Bs. 4
───────────────────────────────────────────────
TOTAL:          Bs. 44
```

---

## ✅ Validaciones de Negocio

### 1. **Validación de Cantidad**
```typescript
totalSeleccionado === presentación.quantity
```
- El cliente debe seleccionar exactamente la cantidad de cookies de la presentación
- Ejemplo: Si elige "6 cookies", debe seleccionar exactamente 6 unidades

### 2. **Validación Cookie Mix** (Tipo COMBO)
```typescript
cookiesClásicas === presentación.classicCount
cookiesRellenas === presentación.filledCount
```
- Debe respetar la proporción definida
- Ejemplo: 6 cookies → obligatorio 3 clásicas + 3 rellenas

### 3. **Validación de Disponibilidad**
```typescript
sabor.available === true
```
- No permitir seleccionar sabores no disponibles
- Controlar sabores semanales/estacionales

### 4. **Validación de Sabores por Tipo**
- Cookies Clásicas → solo sabores clásicos
- Cookies Rellenas → solo sabores rellenos
- Cookie Mix → ambos tipos, respetando proporción

---

## 🛠️ Funciones Principales

### 1. `calculateCustomPrice(order)`
Calcula el precio total incluyendo recargos.

**Input:**
```typescript
{
  productId: 'prod-cookies-rellenas',
  presentationId: 'pres-6-cookies',
  flavors: [
    { flavorId: 'filled-tiramisu', quantity: 2 },
    { flavorId: 'filled-selva-negra', quantity: 4 }
  ]
}
```

**Output:**
```typescript
{
  basePrice: 40,
  surcharges: 4,        // 4 × Bs. 1
  total: 44,
  breakdown: [
    { flavor: 'Tiramisú', quantity: 2, unitSurcharge: 0, subtotal: 0 },
    { flavor: 'Selva negra', quantity: 4, unitSurcharge: 1, subtotal: 4 }
  ]
}
```

### 2. `validateFlavorSelection(order)`
Valida que la selección cumpla las reglas.

**Output:**
```typescript
{
  valid: true | false,
  errors: [
    'Debes seleccionar exactamente 6 cookies. Seleccionaste 5.',
    'El sabor Cerelac | Semanal no está disponible actualmente'
  ]
}
```

### 3. `generateOrderSummary(order)`
Genera un resumen legible para el cliente.

**Output:**
```
Cookies Rellenas - 6 cookies
Precio base: Bs. 40

Sabores seleccionados:
  • 2x Tiramisú
  • 4x Selva negra (+Bs. 1 c/u)

Recargos totales: Bs. 4

TOTAL: Bs. 44
```

---

## 📋 Casos de Uso Especiales

### Caso 1: Cookie Mix
```typescript
const order = {
  productId: 'prod-cookie-mix',
  presentationId: 'mix-6-cookies',
  flavors: [
    // Clásicas (3 obligatorias)
    { flavorId: 'classic-chocochip', quantity: 2 },
    { flavorId: 'classic-red-velvet', quantity: 1 },
    
    // Rellenas (3 obligatorias)
    { flavorId: 'filled-tiramisu', quantity: 1 },
    { flavorId: 'filled-oreo-crunch', quantity: 2 }  // +Bs. 2
  ]
};

// Total: Bs. 40 (base) + Bs. 2 (recargos) = Bs. 42
```

### Caso 2: Producto Fijo
```typescript
const product = products.find(p => p.id === 'prod-mini-cake');
// No requiere personalización
// Precio: Bs. 40 (fijo)
```

### Caso 3: Producto Estacional
```typescript
const christmas = products.filter(p => p.seasonal);
// Solo disponibles en temporada
// Se pueden ocultar/mostrar según fecha
```

---

## 🎨 Ejemplos de Integración UI

### Selector de Sabores (Component)
```typescript
// Para cada sabor disponible
{flavors.map(flavor => (
  <FlavorSelector
    key={flavor.id}
    name={flavor.name}
    surcharge={flavor.surcharge}
    max={presentation.quantity}
    onChange={(qty) => updateSelection(flavor.id, qty)}
  />
))}

// Mostrar recargo si existe
{flavor.surcharge > 0 && (
  <Badge>+Bs. {flavor.surcharge}</Badge>
)}
```

### Validación en Tiempo Real
```typescript
const validation = validateFlavorSelection(currentOrder);

{!validation.valid && (
  <Alert variant="error">
    {validation.errors.map(err => <p>{err}</p>)}
  </Alert>
)}
```

### Resumen de Carrito
```typescript
const pricing = calculateCustomPrice(item);

<CartItem>
  <h4>{product.name} - {presentation.name}</h4>
  <p>Base: Bs. {pricing.basePrice}</p>
  {pricing.surcharges > 0 && (
    <p>Extras: Bs. {pricing.surcharges}</p>
  )}
  <p className="total">Total: Bs. {pricing.total}</p>
</CartItem>
```

---

## 🔄 Flujo de Pedido Completo

```mermaid
graph TD
    A[Cliente selecciona categoría] --> B{Tipo de producto}
    B -->|FIXED| C[Agregar al carrito]
    B -->|CUSTOMIZABLE/COMBO| D[Elegir presentación]
    D --> E[Seleccionar sabores]
    E --> F{Validar selección}
    F -->|Invalid| G[Mostrar errores]
    F -->|Valid| H[Calcular precio]
    H --> I[Mostrar resumen]
    I --> J{Confirmar?}
    J -->|Sí| C
    J -->|No| E
    G --> E
    C --> K[Carrito de compras]
```

---

## 📊 Estructura de Datos en el Carrito

```typescript
interface CartItem {
  id: string;                    // ID único del item en carrito
  productId: string;
  productName: string;
  categoryId: string;
  type: 'CUSTOMIZABLE' | 'FIXED' | 'COMBO';
  
  // Para productos personalizables
  presentationId?: string;
  presentationName?: string;
  selectedFlavors?: FlavorSelection[];
  
  // Precios
  basePrice: number;
  surcharges: number;
  unitPrice: number;             // basePrice + surcharges
  quantity: number;              // Cantidad de packs/unidades
  subtotal: number;              // unitPrice × quantity
  
  // Metadata
  image?: string;
  notes?: string;
}
```

---

## 🚀 Próximas Mejoras Sugeridas

1. **Gestión de Inventario**
   - Límite de unidades disponibles por sabor/día
   - Alertas de stock bajo

2. **Promociones**
   - Descuentos por cantidad
   - Combos especiales
   - Cupones

3. **Personalización Avanzada**
   - Mensajes personalizados en cajas
   - Packaging especial
   - Etiquetas con nombre

4. **Reservas y Pre-Pedidos**
   - Sistema de reserva para productos estacionales
   - Calendario de disponibilidad

5. **Análisis de Ventas**
   - Sabores más vendidos
   - Presentaciones preferidas
   - Análisis por temporada

---

## 📞 Soporte

Para dudas sobre el modelo de datos o reglas de negocio, contactar al equipo de desarrollo.

**Isabella's POS** - Sistema de Punto de Venta
© 2025 Isabella's Baked with Love
