// ============================================================================
// CATÁLOGO COMPLETO DE ISABELLA'S - DATOS MOCKEADOS
// ============================================================================

export interface Flavor {
  id: string;
  name: string;
  surcharge: number; // Recargo adicional en Bs.
  available: boolean;
  seasonal?: boolean; // Para sabores semanales
}

export interface Presentation {
  id: string;
  quantity: number;
  basePrice: number;
  name: string;
  classicCount?: number; // Para Cookie Mix
  filledCount?: number; // Para Cookie Mix
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  seasonal?: boolean;
  seasonName?: string;
}

export interface ProductTemplate {
  id: string;
  name: string;
  categoryId: string;
  type: 'CUSTOMIZABLE' | 'FIXED' | 'COMBO';
  presentations?: Presentation[];
  flavors?: Flavor[];
  fixedPrice?: number;
  description?: string;
  image?: string;
  seasonal?: boolean;
}

// ============================================================================
// CATEGORÍAS
// ============================================================================

export const categories: Category[] = [
  {
    id: 'cat-cookies',
    name: 'COOKIES',
    slug: 'cookies',
    description: 'Nuestras deliciosas galletas artesanales',
  },
  {
    id: 'cat-postres',
    name: 'POSTRES',
    slug: 'postres',
    description: 'Postres caseros hechos con amor',
  },
  {
    id: 'cat-bebidas',
    name: 'BEBIDAS',
    slug: 'bebidas',
  },
  {
    id: 'cat-merch',
    name: 'MERCH',
    slug: 'merch',
    description: 'Productos Isabella\'s',
  },
  {
    id: 'cat-christmas-2025',
    name: 'CHRISTMAS 2025 | LIMITED EDITION',
    slug: 'christmas-2025',
    seasonal: true,
    seasonName: 'Navidad 2025',
  },
];

// ============================================================================
// SABORES - COOKIES CLÁSICAS
// ============================================================================

export const classicFlavors: Flavor[] = [
  {
    id: 'classic-chocochip',
    name: 'Chocolate chip',
    surcharge: 0,
    available: true,
  },
  {
    id: 'classic-double-choco',
    name: 'Double chocolate',
    surcharge: 0,
    available: true,
  },
  {
    id: 'classic-red-velvet',
    name: 'Red velvet',
    surcharge: 0,
    available: true,
  },
  {
    id: 'classic-avena',
    name: 'Avena',
    surcharge: 0,
    available: true,
  },
  {
    id: 'classic-gingerbread',
    name: 'Gingerbread',
    surcharge: 0,
    available: true,
  },
];

// ============================================================================
// SABORES - COOKIES RELLENAS
// ============================================================================

export const filledFlavors: Flavor[] = [
  {
    id: 'filled-selva-negra',
    name: 'Selva negra',
    surcharge: 1,
    available: true,
  },
  {
    id: 'filled-cerelac',
    name: 'Cerelac | Semanal',
    surcharge: 1,
    available: true,
    seasonal: true,
  },
  {
    id: 'filled-tiramisu',
    name: 'Tiramisú',
    surcharge: 0,
    available: true,
  },
  {
    id: 'filled-chocochip-brownie',
    name: 'Chocolate chip rellena de brownie',
    surcharge: 0,
    available: true,
  },
  {
    id: 'filled-redvelvet-nutella',
    name: 'Red velvet rellena de Nutella',
    surcharge: 1,
    available: true,
  },
  {
    id: 'filled-doublechoco-pb',
    name: 'Double chocolate rellena de mantequilla de maní',
    surcharge: 0,
    available: true,
  },
  {
    id: 'filled-lemon-pie',
    name: 'Lemon pie',
    surcharge: 0,
    available: true,
  },
  {
    id: 'filled-carrot-cake',
    name: 'Carrot cake',
    surcharge: 0,
    available: true,
  },
  {
    id: 'filled-oreo-crunch',
    name: 'Oreo crunch',
    surcharge: 1,
    available: true,
  },
  {
    id: 'filled-menta-mia',
    name: 'Menta mía',
    surcharge: 0,
    available: true,
  },
];

// ============================================================================
// PRESENTACIONES - COOKIES
// ============================================================================

export const cookiePresentations: Presentation[] = [
  {
    id: 'pres-4-cookies',
    quantity: 4,
    basePrice: 28,
    name: '4 cookies',
  },
  {
    id: 'pres-6-cookies',
    quantity: 6,
    basePrice: 40,
    name: '6 cookies',
  },
  {
    id: 'pres-12-cookies',
    quantity: 12,
    basePrice: 75,
    name: '12 cookies',
  },
];

// ============================================================================
// PRESENTACIONES - COOKIE MIX
// ============================================================================

export const mixPresentations: Presentation[] = [
  {
    id: 'mix-4-cookies',
    quantity: 4,
    basePrice: 28,
    name: '4 cookies',
    classicCount: 2,
    filledCount: 2,
  },
  {
    id: 'mix-6-cookies',
    quantity: 6,
    basePrice: 40,
    name: '6 cookies',
    classicCount: 3,
    filledCount: 3,
  },
  {
    id: 'mix-12-cookies',
    quantity: 12,
    basePrice: 75,
    name: '12 cookies',
    classicCount: 6,
    filledCount: 6,
  },
];

// ============================================================================
// PRODUCTOS - CATÁLOGO COMPLETO
// ============================================================================

export const products: ProductTemplate[] = [
  // ============ COOKIES CLÁSICAS ============
  {
    id: 'prod-cookies-clasicas',
    name: 'Cookies Clásicas',
    categoryId: 'cat-cookies',
    type: 'CUSTOMIZABLE',
    presentations: cookiePresentations,
    flavors: classicFlavors,
    description: 'Elige tus sabores favoritos. Combinación libre.',
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
  },

  // ============ COOKIES RELLENAS ============
  {
    id: 'prod-cookies-rellenas',
    name: 'Cookies Rellenas',
    categoryId: 'cat-cookies',
    type: 'CUSTOMIZABLE',
    presentations: cookiePresentations,
    flavors: filledFlavors,
    description: 'Cookies con relleno especial. Algunos sabores tienen recargo.',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80',
  },

  // ============ COOKIE MIX ============
  {
    id: 'prod-cookie-mix',
    name: 'Cookie Mix',
    categoryId: 'cat-cookies',
    type: 'COMBO',
    presentations: mixPresentations,
    flavors: [...classicFlavors, ...filledFlavors],
    description: 'Combina cookies clásicas y rellenas en el mismo pack.',
    image: 'https://images.unsplash.com/photo-1486893732792-ab0085cb2d43?auto=format&fit=crop&w=800&q=80',
  },

  // ============ POSTRES ============
  {
    id: 'prod-cookie-bar',
    name: 'Cookie bar | Clásico',
    categoryId: 'cat-postres',
    type: 'FIXED',
    fixedPrice: 18,
    description: 'Base de chocolate chip cookies, relleno de Oreo y NY cheesecake',
    image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-mini-cake',
    name: 'Mini cake',
    categoryId: 'cat-postres',
    type: 'FIXED',
    fixedPrice: 40,
    description: 'Delicioso mini pastel individual',
    image: 'https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-cuchareable-4-leches',
    name: 'Cuchareable de cuatro leches',
    categoryId: 'cat-postres',
    type: 'FIXED',
    fixedPrice: 20,
    description: 'Postre cuchareable de cuatro leches',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-cuchareable-lemon',
    name: 'Cuchareable de lemon pie',
    categoryId: 'cat-postres',
    type: 'FIXED',
    fixedPrice: 20,
    description: 'Postre cuchareable de lemon pie',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
  },

  // ============ BEBIDAS ============
  {
    id: 'prod-agua',
    name: 'Agua',
    categoryId: 'cat-bebidas',
    type: 'FIXED',
    fixedPrice: 7,
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=800&q=80',
  },

  // ============ MERCH ============
  {
    id: 'prod-tarjeta',
    name: 'Tarjeta',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 5,
    description: 'Tarjeta Isabella\'s',
    image: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-stickers',
    name: 'Stickers',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 4,
    description: 'Pack de stickers Isabella\'s',
    image: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-tazas',
    name: 'Tazas',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 40,
    description: 'Taza Isabella\'s',
    image: 'https://images.unsplash.com/photo-1571689935021-9a23c5259ab8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-botellones',
    name: 'Botellones',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 70,
    description: 'Botellón Isabella\'s',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-llaveros',
    name: 'Llaveros',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 20,
    description: 'Llavero Isabella\'s',
    image: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-posavasos',
    name: 'Posavasos',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 15,
    description: 'Posavasos Isabella\'s',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-recetario',
    name: 'Recetario',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 30,
    description: 'Recetario Isabella\'s',
    image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-vinchas',
    name: 'Vinchas',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 30,
    description: 'Vincha Isabella\'s',
    image: 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-gorras',
    name: 'Gorras',
    categoryId: 'cat-merch',
    type: 'FIXED',
    fixedPrice: 45,
    description: 'Gorra Isabella\'s',
    image: 'https://images.unsplash.com/photo-1575428652377-a2d80e2277fc?auto=format&fit=crop&w=800&q=80',
  },

  // ============ CHRISTMAS 2025 ============
  {
    id: 'prod-gift-box',
    name: 'Gift Box',
    categoryId: 'cat-christmas-2025',
    type: 'FIXED',
    fixedPrice: 140,
    seasonal: true,
    description: 'Caja especial de Navidad con cookies premium',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-petit-box',
    name: 'Petit Box',
    categoryId: 'cat-christmas-2025',
    type: 'FIXED',
    fixedPrice: 60,
    seasonal: true,
    description: 'Caja pequeña especial de Navidad',
    image: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-tarjeta-navidad',
    name: 'Tarjeta',
    categoryId: 'cat-christmas-2025',
    type: 'FIXED',
    fixedPrice: 5,
    seasonal: true,
    description: 'Tarjeta navideña',
    image: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80',
  },
];

// ============================================================================
// LÓGICA DE NEGOCIO - HELPERS
// ============================================================================

export interface FlavorSelection {
  flavorId: string;
  quantity: number;
}

export interface CustomOrder {
  productId: string;
  presentationId: string;
  flavors: FlavorSelection[];
}

/**
 * Calcula el precio total de un pedido personalizado de cookies
 */
export function calculateCustomPrice(order: CustomOrder): {
  basePrice: number;
  surcharges: number;
  total: number;
  breakdown: Array<{ flavor: string; quantity: number; unitSurcharge: number; subtotal: number }>;
} {
  const product = products.find((p) => p.id === order.productId);
  const presentation = product?.presentations?.find((p) => p.id === order.presentationId);

  if (!product || !presentation) {
    throw new Error('Producto o presentación no encontrada');
  }

  const breakdown: Array<{
    flavor: string;
    quantity: number;
    unitSurcharge: number;
    subtotal: number;
  }> = [];

  let totalSurcharges = 0;

  // Calcular recargos por sabor
  order.flavors.forEach((selection) => {
    const flavor = product.flavors?.find((f) => f.id === selection.flavorId);
    if (flavor) {
      const surcharge = flavor.surcharge * selection.quantity;
      totalSurcharges += surcharge;
      breakdown.push({
        flavor: flavor.name,
        quantity: selection.quantity,
        unitSurcharge: flavor.surcharge,
        subtotal: surcharge,
      });
    }
  });

  return {
    basePrice: presentation.basePrice,
    surcharges: totalSurcharges,
    total: presentation.basePrice + totalSurcharges,
    breakdown,
  };
}

/**
 * Valida que la selección de sabores sea correcta según el tipo de producto
 */
export function validateFlavorSelection(order: CustomOrder): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const product = products.find((p) => p.id === order.productId);
  const presentation = product?.presentations?.find((p) => p.id === order.presentationId);

  if (!product || !presentation) {
    return { valid: false, errors: ['Producto o presentación no encontrada'] };
  }

  // Calcular cantidad total seleccionada
  const totalSelected = order.flavors.reduce((sum, f) => sum + f.quantity, 0);

  // Validación básica de cantidad
  if (totalSelected !== presentation.quantity) {
    errors.push(
      `Debes seleccionar exactamente ${presentation.quantity} cookies. Seleccionaste ${totalSelected}.`
    );
  }

  // Validación específica para Cookie Mix
  if (product.type === 'COMBO' && presentation.classicCount && presentation.filledCount) {
    const classicSelected = order.flavors
      .filter((f) => classicFlavors.some((cf) => cf.id === f.flavorId))
      .reduce((sum, f) => sum + f.quantity, 0);

    const filledSelected = order.flavors
      .filter((f) => filledFlavors.some((ff) => ff.id === f.flavorId))
      .reduce((sum, f) => sum + f.quantity, 0);

    if (classicSelected !== presentation.classicCount) {
      errors.push(
        `Debes seleccionar ${presentation.classicCount} cookies clásicas. Seleccionaste ${classicSelected}.`
      );
    }

    if (filledSelected !== presentation.filledCount) {
      errors.push(
        `Debes seleccionar ${presentation.filledCount} cookies rellenas. Seleccionaste ${filledSelected}.`
      );
    }
  }

  // Validar que los sabores existan y estén disponibles
  order.flavors.forEach((selection) => {
    const flavor = product.flavors?.find((f) => f.id === selection.flavorId);
    if (!flavor) {
      errors.push(`Sabor con id ${selection.flavorId} no encontrado`);
    } else if (!flavor.available) {
      errors.push(`El sabor ${flavor.name} no está disponible actualmente`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Genera un resumen legible del pedido
 */
export function generateOrderSummary(order: CustomOrder): string {
  const product = products.find((p) => p.id === order.productId);
  const presentation = product?.presentations?.find((p) => p.id === order.presentationId);
  const pricing = calculateCustomPrice(order);

  if (!product || !presentation) return 'Producto no encontrado';

  let summary = `${product.name} - ${presentation.name}\n`;
  summary += `Precio base: Bs. ${pricing.basePrice}\n\n`;
  summary += `Sabores seleccionados:\n`;

  order.flavors.forEach((selection) => {
    const flavor = product.flavors?.find((f) => f.id === selection.flavorId);
    if (flavor) {
      const surchargeText = flavor.surcharge > 0 ? ` (+Bs. ${flavor.surcharge} c/u)` : '';
      summary += `  • ${selection.quantity}x ${flavor.name}${surchargeText}\n`;
    }
  });

  if (pricing.surcharges > 0) {
    summary += `\nRecargos totales: Bs. ${pricing.surcharges}\n`;
  }

  summary += `\nTOTAL: Bs. ${pricing.total}`;

  return summary;
}
