// ============================================================================
// TypeScript Interfaces - Aligned with PostgreSQL Schema
// ============================================================================

export interface User {
  id: string; // UUID
  full_name: string;
  email: string;
  role: 'ADMIN' | 'CASHIER';
  password_hash?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// Supabase Branch (renamed to avoid conflict)
export interface BranchDB {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  manager_name?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// Supabase Product (renamed to avoid conflict)
export interface ProductDB {
  id: string;
  name: string;
  description?: string;
  category?: string;
  base_price: number;
  base_cost: number;
  stock_min: number;
  image_url?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductVariantDB {
  id: string;
  product_id: string;
  variant_name: string;
  sku: string;
  price_override?: number;
  cost_override?: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  // Joined data
  product?: ProductDB;
  inventory?: Inventory;
}

export interface Inventory {
  id: string;
  product_variant_id: string;
  branch_id: string;
  current_stock: number;
  last_restock_date?: string;
  updated_at: string;
}

export interface InventoryMovement {
  id: string;
  product_variant_id: string;
  branch_id: string;
  movement_type: 'IN' | 'OUT' | 'LOSS' | 'ADJUST';
  quantity: number;
  previous_stock: number;
  new_stock: number;
  note?: string;
  user_id: string;
  created_at: string;
}

export interface CashSession {
  id: string;
  branch_id: string;
  user_id: string;
  open_time: string;
  close_time?: string;
  opening_amount: number;
  closing_amount?: number;
  expected_amount?: number;
  difference?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  sale_number: string;
  branch_id: string;
  user_id: string;
  customer_id?: string;
  cash_session_id?: string;
  sale_date: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_method: 'CASH' | 'CARD' | 'TRANSFER' | 'QR';
  payment_received?: number;
  change_given: number;
  notes?: string;
  voided: boolean;
  voided_reason?: string;
  voided_at?: string;
  voided_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  items?: SaleItem[];
  user?: User;
  customer?: Customer;
  branch?: Branch;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_variant_id: string;
  quantity: number;
  unit_price: number;
  discount: number;
  subtotal: number;
  created_at: string;
  // Joined data
  product_variant?: ProductVariant;
}

export interface CashMovement {
  id: string;
  session_id: string;
  movement_type: 'INCOME' | 'EXPENSE' | 'WITHDRAWAL' | 'DEPOSIT';
  amount: number;
  category?: string;
  note?: string;
  created_at: string;
}

// ============================================================================
// View Interfaces
// ============================================================================

export interface InventoryStatusView {
  product_id: string;
  product_name: string;
  category?: string;
  variant_id: string;
  variant_name: string;
  sku: string;
  branch_id: string;
  branch_name: string;
  current_price: number;
  current_cost: number;
  current_stock: number;
  stock_min: number;
  stock_status: 'LOW' | 'OUT' | 'OK';
  last_restock_date?: string;
  last_updated: string;
}

export interface DailySalesSummary {
  sale_day: string;
  branch_id: string;
  branch_name: string;
  total_transactions: number;
  total_sales: number;
  total_subtotal: number;
  total_tax: number;
  total_discount: number;
  avg_ticket: number;
  payment_method: string;
}

// ============================================================================
// Dashboard Metrics
// ============================================================================

export interface DashboardMetrics {
  dailySales: number;
  monthlySales: number;
  topProducts: Array<{ name: string; sales: number }>;
  todayOrders: number;
  averageTicket: number;
  openCashSessions: number;
  lowStockItems: number;
}

// ============================================================================
// Mock System Types (Legacy - for in-memory data)
// ============================================================================

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category?: string;
  stockByBranch: Record<string, number>;
  metadata?: {
    templateId?: string;
    presentationId?: string;
    type?: 'CUSTOMIZABLE' | 'FIXED' | 'COMBO';
    quantity?: number;
    classicCount?: number;
    filledCount?: number;
  };
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  manager: string;
  isActive: boolean;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  branchId: string;
  branchName: string;
  date: string;
  items: SaleItem[];
  total: number;
  cashier: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'cashier';
}
