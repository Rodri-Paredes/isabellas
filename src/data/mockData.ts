import { Product, Branch, Sale, User, DashboardMetrics } from '../types';
import { 
  products as catalogProducts, 
  categories,
  type ProductTemplate 
} from './catalogData';

// Convertir catálogo a formato Product del sistema
function convertCatalogToProducts(): Product[] {
  const converted: Product[] = [];
  
  catalogProducts.forEach((template) => {
    const category = categories.find(c => c.id === template.categoryId);
    
    if (template.type === 'FIXED') {
      // Productos con precio fijo
      converted.push({
        id: template.id,
        name: template.name,
        description: template.description || '',
        price: template.fixedPrice || 0,
        image: template.image || 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800',
        category: category?.name || 'Otros',
        stockByBranch: {
          '1': 50,
          '2': 30,
          '3': 40,
        },
      });
    } else if (template.type === 'CUSTOMIZABLE' || template.type === 'COMBO') {
      // Productos personalizables - crear una variante por presentación
      template.presentations?.forEach((presentation) => {
        converted.push({
          id: `${template.id}-${presentation.id}`,
          name: `${template.name} - ${presentation.name}`,
          description: template.description || '',
          price: presentation.basePrice,
          image: template.image || 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800',
          category: category?.name || 'Cookies',
          stockByBranch: {
            '1': 100,
            '2': 80,
            '3': 90,
          },
          // Metadata adicional para el producto
          metadata: {
            templateId: template.id,
            presentationId: presentation.id,
            type: template.type,
            quantity: presentation.quantity,
            classicCount: presentation.classicCount,
            filledCount: presentation.filledCount,
          },
        });
      });
    }
  });
  
  return converted;
}

export const mockProducts: Product[] = convertCatalogToProducts();

export const mockUser: User = {
  id: '1',
  email: 'admin@isabellas.com',
  name: 'Isabella García',
  role: 'admin',
};

export const mockBranches: Branch[] = [
  {
    id: '1',
    name: 'Centro',
    address: 'Av. Principal 123, Centro',
    phone: '+52 33 1234 5678',
    manager: 'María López',
    isActive: true,
  },
  {
    id: '2',
    name: 'Plaza Norte',
    address: 'Plaza Norte Local 45',
    phone: '+52 33 8765 4321',
    manager: 'Carlos Ruiz',
    isActive: true,
  },
  {
    id: '3',
    name: 'Andares',
    address: 'Andares Shopping Mall, Piso 2',
    phone: '+52 33 5555 6789',
    manager: 'Ana Martínez',
    isActive: true,
  },
];

export const mockSales: Sale[] = [
  {
    id: '1',
    branchId: '1',
    branchName: 'Centro',
    date: new Date().toISOString(),
    items: [
      {
        productId: '1',
        productName: 'Chocolate Chip Classic',
        quantity: 3,
        price: 35,
        subtotal: 105,
      },
      {
        productId: '5',
        productName: 'Double Chocolate Fudge',
        quantity: 2,
        price: 45,
        subtotal: 90,
      },
    ],
    total: 195,
    cashier: 'Isabella García',
  },
  {
    id: '2',
    branchId: '1',
    branchName: 'Centro',
    date: new Date().toISOString(),
    items: [
      {
        productId: '2',
        productName: 'Red Velvet Dreams',
        quantity: 5,
        price: 42,
        subtotal: 210,
      },
    ],
    total: 210,
    cashier: 'María López',
  },
  {
    id: '3',
    branchId: '2',
    branchName: 'Plaza Norte',
    date: new Date().toISOString(),
    items: [
      {
        productId: '1',
        productName: 'Chocolate Chip Classic',
        quantity: 4,
        price: 35,
        subtotal: 140,
      },
      {
        productId: '3',
        productName: 'Matcha White Chocolate',
        quantity: 3,
        price: 48,
        subtotal: 144,
      },
    ],
    total: 284,
    cashier: 'Carlos Ruiz',
  },
  {
    id: '4',
    branchId: '2',
    branchName: 'Plaza Norte',
    date: new Date().toISOString(),
    items: [
      {
        productId: '4',
        productName: 'Oatmeal Raisin',
        quantity: 6,
        price: 38,
        subtotal: 228,
      },
    ],
    total: 228,
    cashier: 'Carlos Ruiz',
  },
  {
    id: '5',
    branchId: '3',
    branchName: 'Andares',
    date: new Date().toISOString(),
    items: [
      {
        productId: '5',
        productName: 'Double Chocolate Fudge',
        quantity: 4,
        price: 45,
        subtotal: 180,
      },
      {
        productId: '6',
        productName: 'Lemon Glazed',
        quantity: 3,
        price: 40,
        subtotal: 120,
      },
    ],
    total: 300,
    cashier: 'Ana Martínez',
  },
  {
    id: '6',
    branchId: '3',
    branchName: 'Andares',
    date: new Date().toISOString(),
    items: [
      {
        productId: '2',
        productName: 'Red Velvet Dreams',
        quantity: 2,
        price: 42,
        subtotal: 84,
      },
      {
        productId: '3',
        productName: 'Matcha White Chocolate',
        quantity: 2,
        price: 48,
        subtotal: 96,
      },
    ],
    total: 180,
    cashier: 'Ana Martínez',
  },
  {
    id: '7',
    branchId: '1',
    branchName: 'Centro',
    date: new Date().toISOString(),
    items: [
      {
        productId: '6',
        productName: 'Lemon Glazed',
        quantity: 4,
        price: 40,
        subtotal: 160,
      },
    ],
    total: 160,
    cashier: 'María López',
  },
];

export const mockMetrics: DashboardMetrics = {
  dailySales: 8450,
  monthlySales: 186750,
  topProducts: [
    { name: 'Chocolate Chip Classic', sales: 245 },
    { name: 'Double Chocolate Fudge', sales: 198 },
    { name: 'Red Velvet Dreams', sales: 156 },
    { name: 'Matcha White Chocolate', sales: 142 },
    { name: 'Lemon Glazed', sales: 128 },
  ],
  activeBranches: 3,
  todayOrders: 47,
  averageTicket: 179.79,
};
