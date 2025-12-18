// ============================================================================
// EJEMPLOS DE USO DEL CATÁLOGO DE ISABELLA'S
// ============================================================================

import {
  products,
  categories,
  classicFlavors,
  filledFlavors,
  calculateCustomPrice,
  validateFlavorSelection,
  generateOrderSummary,
  type CustomOrder,
  type FlavorSelection,
} from './catalogData';

// ============================================================================
// EJEMPLO 1: Pedido de Cookies Clásicas
// ============================================================================

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 1: Cookies Clásicas - 6 unidades');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const order1: CustomOrder = {
  productId: 'prod-cookies-clasicas',
  presentationId: 'pres-6-cookies',
  flavors: [
    { flavorId: 'classic-chocochip', quantity: 3 },
    { flavorId: 'classic-double-choco', quantity: 2 },
    { flavorId: 'classic-red-velvet', quantity: 1 },
  ],
};

const validation1 = validateFlavorSelection(order1);
console.log('✅ Validación:', validation1.valid ? 'OK' : 'ERROR');

if (validation1.valid) {
  const pricing1 = calculateCustomPrice(order1);
  console.log('\n📊 Desglose de precio:');
  console.log(`Precio base: Bs. ${pricing1.basePrice}`);
  console.log(`Recargos: Bs. ${pricing1.surcharges}`);
  console.log(`TOTAL: Bs. ${pricing1.total}`);
  
  console.log('\n📝 Resumen del pedido:');
  console.log(generateOrderSummary(order1));
} else {
  console.log('❌ Errores:', validation1.errors);
}

// ============================================================================
// EJEMPLO 2: Pedido de Cookies Rellenas con Recargos
// ============================================================================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 2: Cookies Rellenas - 12 unidades');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const order2: CustomOrder = {
  productId: 'prod-cookies-rellenas',
  presentationId: 'pres-12-cookies',
  flavors: [
    { flavorId: 'filled-tiramisu', quantity: 3 },           // Sin recargo
    { flavorId: 'filled-selva-negra', quantity: 4 },        // +Bs. 1 c/u
    { flavorId: 'filled-oreo-crunch', quantity: 3 },        // +Bs. 1 c/u
    { flavorId: 'filled-redvelvet-nutella', quantity: 2 },  // +Bs. 1 c/u
  ],
};

const validation2 = validateFlavorSelection(order2);
console.log('✅ Validación:', validation2.valid ? 'OK' : 'ERROR');

if (validation2.valid) {
  const pricing2 = calculateCustomPrice(order2);
  console.log('\n📊 Desglose de precio:');
  console.log(`Precio base: Bs. ${pricing2.basePrice}`);
  console.log(`Recargos: Bs. ${pricing2.surcharges}`);
  console.log(`TOTAL: Bs. ${pricing2.total}`);
  
  console.log('\n🧾 Detalle de recargos:');
  pricing2.breakdown.forEach((item) => {
    if (item.unitSurcharge > 0) {
      console.log(
        `  ${item.quantity}x ${item.flavor} (+Bs. ${item.unitSurcharge} c/u) = Bs. ${item.subtotal}`
      );
    }
  });
  
  console.log('\n📝 Resumen del pedido:');
  console.log(generateOrderSummary(order2));
}

// ============================================================================
// EJEMPLO 3: Cookie Mix (Combo)
// ============================================================================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 3: Cookie Mix - 6 cookies (3+3)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const order3: CustomOrder = {
  productId: 'prod-cookie-mix',
  presentationId: 'mix-6-cookies',
  flavors: [
    // Clásicas (debe ser exactamente 3)
    { flavorId: 'classic-chocochip', quantity: 2 },
    { flavorId: 'classic-avena', quantity: 1 },
    
    // Rellenas (debe ser exactamente 3)
    { flavorId: 'filled-tiramisu', quantity: 1 },
    { flavorId: 'filled-lemon-pie', quantity: 1 },
    { flavorId: 'filled-oreo-crunch', quantity: 1 },  // +Bs. 1
  ],
};

const validation3 = validateFlavorSelection(order3);
console.log('✅ Validación:', validation3.valid ? 'OK' : 'ERROR');

if (validation3.valid) {
  const pricing3 = calculateCustomPrice(order3);
  console.log('\n📊 Desglose de precio:');
  console.log(`Precio base: Bs. ${pricing3.basePrice}`);
  console.log(`Recargos: Bs. ${pricing3.surcharges}`);
  console.log(`TOTAL: Bs. ${pricing3.total}`);
  
  console.log('\n📝 Resumen del pedido:');
  console.log(generateOrderSummary(order3));
}

// ============================================================================
// EJEMPLO 4: Validación FALLIDA - Cookie Mix con proporción incorrecta
// ============================================================================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 4: Cookie Mix - Validación FALLIDA');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const order4: CustomOrder = {
  productId: 'prod-cookie-mix',
  presentationId: 'mix-6-cookies',
  flavors: [
    // Solo clásicas (debería tener 3 clásicas + 3 rellenas)
    { flavorId: 'classic-chocochip', quantity: 4 },
    { flavorId: 'classic-avena', quantity: 2 },
  ],
};

const validation4 = validateFlavorSelection(order4);
console.log('✅ Validación:', validation4.valid ? 'OK' : 'ERROR');

if (!validation4.valid) {
  console.log('\n❌ Errores encontrados:');
  validation4.errors.forEach((error, index) => {
    console.log(`  ${index + 1}. ${error}`);
  });
}

// ============================================================================
// EJEMPLO 5: Listar productos por categoría
// ============================================================================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 5: Productos por categoría');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

categories.forEach((category) => {
  const categoryProducts = products.filter((p) => p.categoryId === category.id);
  
  console.log(`\n📂 ${category.name}${category.seasonal ? ' ⏰ TEMPORAL' : ''}`);
  console.log(`   (${categoryProducts.length} productos)`);
  
  categoryProducts.forEach((product) => {
    if (product.type === 'FIXED') {
      console.log(`   • ${product.name} - Bs. ${product.fixedPrice}`);
    } else {
      console.log(`   • ${product.name} (personalizable)`);
      product.presentations?.forEach((pres) => {
        console.log(`     → ${pres.name}: Bs. ${pres.basePrice}`);
      });
    }
  });
});

// ============================================================================
// EJEMPLO 6: Sabores con recargo
// ============================================================================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 6: Sabores Premium (con recargo)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const premiumFlavors = filledFlavors.filter((f) => f.surcharge > 0);

console.log('🌟 Sabores rellenos premium:');
premiumFlavors.forEach((flavor) => {
  const seasonalTag = flavor.seasonal ? ' [SEMANAL]' : '';
  console.log(`   • ${flavor.name}${seasonalTag} - +Bs. ${flavor.surcharge}`);
});

// ============================================================================
// EJEMPLO 7: Simular carrito de compras
// ============================================================================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 7: Carrito de Compras Completo');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

interface CartItem {
  order?: CustomOrder;
  productId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  name: string;
}

const cart: CartItem[] = [
  // Item 1: Cookies Rellenas
  {
    order: order2,
    productId: 'prod-cookies-rellenas',
    quantity: 1,
    unitPrice: calculateCustomPrice(order2).total,
    subtotal: calculateCustomPrice(order2).total,
    name: 'Cookies Rellenas - 12 unidades',
  },
  // Item 2: Mini Cake (producto fijo)
  {
    productId: 'prod-mini-cake',
    quantity: 2,
    unitPrice: 40,
    subtotal: 80,
    name: 'Mini cake',
  },
  // Item 3: Agua
  {
    productId: 'prod-agua',
    quantity: 3,
    unitPrice: 7,
    subtotal: 21,
    name: 'Agua',
  },
];

console.log('🛒 CARRITO DE COMPRAS:\n');

let cartTotal = 0;
cart.forEach((item, index) => {
  console.log(`${index + 1}. ${item.name}`);
  console.log(`   Cantidad: ${item.quantity}`);
  console.log(`   Precio unitario: Bs. ${item.unitPrice}`);
  console.log(`   Subtotal: Bs. ${item.subtotal}\n`);
  cartTotal += item.subtotal;
});

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`💰 TOTAL DEL PEDIDO: Bs. ${cartTotal}`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

// ============================================================================
// EJEMPLO 8: Filtrar productos estacionales
// ============================================================================

console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('EJEMPLO 8: Productos de Temporada');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const seasonalProducts = products.filter((p) => p.seasonal);

console.log('🎄 Productos especiales:');
seasonalProducts.forEach((product) => {
  console.log(`   • ${product.name} - Bs. ${product.fixedPrice}`);
  console.log(`     ${product.description}`);
});

console.log('\n\n✅ Todos los ejemplos ejecutados correctamente!');
