import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Database helper functions
export const db = {
  // Users
  users: {
    getAll: () => supabase.from('users').select('*').eq('active', true),
    getById: (id: string) => supabase.from('users').select('*').eq('id', id).single(),
    getByEmail: (email: string) => supabase.from('users').select('*').eq('email', email).single(),
    create: (user: any) => supabase.from('users').insert(user).select().single(),
    update: (id: string, user: any) => supabase.from('users').update(user).eq('id', id).select().single(),
  },

  // Branches
  branches: {
    getAll: () => supabase.from('branches').select('*').eq('active', true).order('name'),
    getById: (id: string) => supabase.from('branches').select('*').eq('id', id).single(),
    create: (branch: any) => supabase.from('branches').insert(branch).select().single(),
    update: (id: string, branch: any) => supabase.from('branches').update(branch).eq('id', id).select().single(),
    delete: (id: string) => supabase.from('branches').update({ active: false }).eq('id', id),
  },

  // Products
  products: {
    getAll: () => supabase.from('products').select('*').eq('active', true),
    getById: (id: string) => supabase.from('products').select('*').eq('id', id).single(),
    create: (product: any) => supabase.from('products').insert(product).select().single(),
    update: (id: string, product: any) => supabase.from('products').update(product).eq('id', id).select().single(),
    delete: (id: string) => supabase.from('products').update({ active: false }).eq('id', id),
  },

  // Product Variants
  variants: {
    getAll: () => supabase.from('product_variants').select('*, product:products(*), inventory(*)').eq('active', true),
    getByProduct: (productId: string) => supabase.from('product_variants').select('*, inventory(*)').eq('product_id', productId).eq('active', true),
    getBySku: (sku: string) => supabase.from('product_variants').select('*, product:products(*), inventory(*)').eq('sku', sku).single(),
    create: (variant: any) => supabase.from('product_variants').insert(variant).select().single(),
    update: (id: string, variant: any) => supabase.from('product_variants').update(variant).eq('id', id).select().single(),
  },

  // Inventory
  inventory: {
    getAll: () => supabase.from('v_inventory_status').select('*'),
    getByBranch: (branchId: string) => supabase.from('v_inventory_status').select('*').eq('branch_id', branchId),
    getByVariantAndBranch: (variantId: string, branchId: string) => 
      supabase.from('inventory').select('*').eq('product_variant_id', variantId).eq('branch_id', branchId).single(),
    getLowStock: (branchId?: string) => {
      let query = supabase.from('v_inventory_status').select('*').in('stock_status', ['LOW', 'OUT']);
      if (branchId) query = query.eq('branch_id', branchId);
      return query;
    },
    updateStock: (variantId: string, branchId: string, stock: number) => 
      supabase.from('inventory')
        .update({ current_stock: stock, updated_at: new Date().toISOString() })
        .eq('product_variant_id', variantId)
        .eq('branch_id', branchId),
    upsert: (inventory: any) => supabase.from('inventory').upsert(inventory, { onConflict: 'product_variant_id,branch_id' }).select().single(),
  },

  // Inventory Movements
  movements: {
    create: (movement: any) => supabase.from('inventory_movements').insert(movement).select().single(),
    getByVariant: (variantId: string) => 
      supabase.from('inventory_movements').select('*, user:users(full_name)').eq('product_variant_id', variantId).order('created_at', { ascending: false }),
    getRecent: (limit = 50) => 
      supabase.from('inventory_movements').select('*, product_variant:product_variants(variant_name, product:products(name)), user:users(full_name)').order('created_at', { ascending: false }).limit(limit),
  },

  // Sales
  sales: {
    getAll: (branchId?: string) => {
      let query = supabase.from('sales').select('*, user:users(full_name), customer:customers(name), branch:branches(name)').eq('voided', false);
      if (branchId) query = query.eq('branch_id', branchId);
      return query.order('sale_date', { ascending: false });
    },
    getById: (id: string) => 
      supabase.from('sales').select('*, items:sale_items(*, product_variant:product_variants(variant_name, product:products(name))), user:users(full_name), customer:customers(*), branch:branches(*)').eq('id', id).single(),
    getByDate: (startDate: string, endDate: string, branchId?: string) => {
      let query = supabase.from('sales').select('*').gte('sale_date', startDate).lte('sale_date', endDate).eq('voided', false);
      if (branchId) query = query.eq('branch_id', branchId);
      return query.order('sale_date', { ascending: false });
    },
    getBySession: (sessionId: string) => 
      supabase.from('sales').select('*').eq('cash_session_id', sessionId).eq('voided', false),
    create: (sale: any) => supabase.from('sales').insert(sale).select().single(),
    void: (id: string, reason: string, userId: string) => 
      supabase.from('sales').update({ 
        voided: true, 
        voided_reason: reason, 
        voided_at: new Date().toISOString(), 
        voided_by: userId 
      }).eq('id', id),
  },

  // Sale Items
  saleItems: {
    create: (items: any[]) => supabase.from('sale_items').insert(items).select(),
    getBySale: (saleId: string) => 
      supabase.from('sale_items').select('*, product_variant:product_variants(variant_name, sku, product:products(name))').eq('sale_id', saleId),
  },

  // Cash Sessions
  sessions: {
    getOpen: (branchId?: string, userId?: string) => {
      let query = supabase.from('cash_sessions').select('*, branch:branches(name)').is('close_time', null);
      if (branchId) query = query.eq('branch_id', branchId);
      if (userId) query = query.eq('user_id', userId);
      return query.order('open_time', { ascending: false });
    },
    getById: (id: string) => supabase.from('cash_sessions').select('*, user:users(full_name), branch:branches(*)').eq('id', id).single(),
    getByUser: (userId: string, branchId?: string) => {
      let query = supabase.from('cash_sessions').select('*').eq('user_id', userId);
      if (branchId) query = query.eq('branch_id', branchId);
      return query.order('open_time', { ascending: false }).limit(10);
    },
    create: (session: any) => supabase.from('cash_sessions').insert(session).select().single(),
    close: (id: string, closing: any) => supabase.from('cash_sessions').update(closing).eq('id', id).select().single(),
  },

  // Cash Movements
  cashMovements: {
    create: (movement: any) => supabase.from('cash_movements').insert(movement).select().single(),
    getBySession: (sessionId: string) => 
      supabase.from('cash_movements').select('*').eq('session_id', sessionId).order('created_at', { ascending: false }),
  },

  // Customers
  customers: {
    getAll: () => supabase.from('customers').select('*').eq('active', true).order('name'),
    getById: (id: string) => supabase.from('customers').select('*').eq('id', id).single(),
    search: (term: string) => 
      supabase.from('customers').select('*').or(`name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`).eq('active', true).limit(10),
    create: (customer: any) => supabase.from('customers').insert(customer).select().single(),
    update: (id: string, customer: any) => supabase.from('customers').update(customer).eq('id', id).select().single(),
  },

  // Reports & Analytics
  reports: {
    dailySales: (date?: string) => {
      const targetDate = date || new Date().toISOString().split('T')[0];
      return supabase.from('v_daily_sales_summary').select('*').eq('sale_day', targetDate);
    },
    topProducts: (startDate: string, endDate: string, limit = 10) => 
      supabase.rpc('get_top_products', { start_date: startDate, end_date: endDate, product_limit: limit }),
    salesByPaymentMethod: (startDate: string, endDate: string) =>
      supabase.from('sales').select('payment_method, total').gte('sale_date', startDate).lte('sale_date', endDate).eq('voided', false),
  },
};

// Real-time subscriptions
export const subscriptions = {
  sales: (callback: (payload: any) => void) => 
    supabase.channel('sales_channel').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sales' }, callback).subscribe(),
  
  inventory: (callback: (payload: any) => void) =>
    supabase.channel('inventory_channel').on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, callback).subscribe(),
};
