import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ProductDB, ProductVariantDB, Sale, Customer, InventoryStatusView, BranchDB } from '../types';
import { db, supabase } from '../lib/supabase';
import { useAuth } from './AuthContext.supabase';

interface DataContextType {
  branches: BranchDB[];
  products: ProductDB[];
  variants: ProductVariantDB[];
  sales: Sale[];
  customers: Customer[];
  inventory: InventoryStatusView[];
  selectedBranch: string | null;
  loading: boolean;
  setSelectedBranch: (branchId: string | null) => void;
  
  // Branch operations
  addBranch: (branch: Omit<BranchDB, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateBranch: (id: string, branch: Partial<BranchDB>) => Promise<void>;
  deleteBranch: (id: string) => Promise<void>;
  
  // Product operations
  addProduct: (product: Omit<ProductDB, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<ProductDB>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  
  // Variant operations
  addVariant: (variant: Omit<ProductVariantDB, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateVariant: (id: string, variant: Partial<ProductVariantDB>) => Promise<void>;
  
  // Sale operations
  addSale: (sale: Omit<Sale, 'id' | 'sale_number' | 'created_at' | 'updated_at'>) => Promise<void>;
  voidSale: (id: string, reason: string) => Promise<void>;
  
  // Inventory operations
  updateStock: (variantId: string, branchId: string, quantity: number, movementType: 'IN' | 'OUT' | 'LOSS' | 'ADJUST', note?: string) => Promise<void>;
  
  // Customer operations
  addCustomer: (customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
  
  // Refresh data
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [branches, setBranches] = useState<BranchDB[]>([]);
  const [products, setProducts] = useState<ProductDB[]>([]);
  const [variants, setVariants] = useState<ProductVariantDB[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<InventoryStatusView[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    if (user) {
      loadAllData();
      
      // Set up real-time subscriptions
      const salesChannel = supabase
        .channel('sales_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, () => {
          loadSales();
        })
        .subscribe();

      const inventoryChannel = supabase
        .channel('inventory_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, () => {
          loadInventory();
        })
        .subscribe();

      return () => {
        salesChannel.unsubscribe();
        inventoryChannel.unsubscribe();
      };
    }
  }, [user]);

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([
      loadBranches(),
      loadProducts(),
      loadVariants(),
      loadSales(),
      loadCustomers(),
      loadInventory(),
    ]);
    setLoading(false);
  };

  const loadBranches = async () => {
    try {
      const { data, error } = await db.branches.getAll();
      if (error) throw error;
      setBranches(data || []);
    } catch (error) {
      console.error('Error loading branches:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const { data, error } = await db.products.getAll();
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const loadVariants = async () => {
    try {
      const { data, error } = await db.variants.getAll();
      if (error) throw error;
      setVariants(data || []);
    } catch (error) {
      console.error('Error loading variants:', error);
    }
  };

  const loadSales = async () => {
    try {
      const { data, error } = await db.sales.getAll();
      if (error) throw error;
      setSales(data || []);
    } catch (error) {
      console.error('Error loading sales:', error);
    }
  };

  const loadCustomers = async () => {
    try {
      const { data, error } = await db.customers.getAll();
      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const loadInventory = async () => {
    try {
      const { data, error } = await db.inventory.getAll();
      if (error) throw error;
      setInventory(data || []);
    } catch (error) {
      console.error('Error loading inventory:', error);
    }
  };

  const addProduct = async (product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { error } = await db.products.create(product);
      if (error) throw error;
      await loadProducts();
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  };

  const updateProduct = async (id: string, product: Partial<Product>) => {
    try {
      const { error } = await db.products.update(id, product);
      if (error) throw error;
      await loadProducts();
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const { error } = await db.products.delete(id);
      if (error) throw error;
      await loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  };

  const addVariant = async (variant: Omit<ProductVariant, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await db.variants.create(variant);
      if (error) throw error;
      
      // Create inventory record for new variant
      if (data) {
        await supabase.from('inventory').insert({
          product_variant_id: data.id,
          current_stock: 0,
        });
      }
      
      await loadVariants();
      await loadInventory();
    } catch (error) {
      console.error('Error adding variant:', error);
      throw error;
    }
  };

  const updateVariant = async (id: string, variant: Partial<ProductVariant>) => {
    try {
      const { error } = await db.variants.update(id, variant);
      if (error) throw error;
      await loadVariants();
    } catch (error) {
      console.error('Error updating variant:', error);
      throw error;
    }
  };

  const addSale = async (sale: Omit<Sale, 'id' | 'sale_number' | 'created_at' | 'updated_at'>) => {
    try {
      if (!user) throw new Error('User not authenticated');

      // Create sale
      const { data: saleData, error: saleError } = await db.sales.create({
        ...sale,
        user_id: user.id,
      });

      if (saleError) throw saleError;

      // Create sale items
      if (saleData && sale.items) {
        const items = sale.items.map((item) => ({
          sale_id: saleData.id,
          product_variant_id: item.product_variant_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount: item.discount || 0,
          subtotal: item.subtotal,
        }));

        const { error: itemsError } = await db.saleItems.create(items);
        if (itemsError) throw itemsError;

        // Update inventory for each item
        for (const item of sale.items) {
          await updateStock(item.product_variant_id, sale.branch_id, item.quantity, 'OUT', `Sale ${saleData.sale_number}`);
        }
      }

      await loadSales();
    } catch (error) {
      console.error('Error adding sale:', error);
      throw error;
    }
  };

  const voidSale = async (id: string, reason: string) => {
    try {
      if (!user) throw new Error('User not authenticated');

      // Get sale with items to restore inventory
      const { data: saleData, error: saleError } = await db.sales.getById(id);
      if (saleError) throw saleError;
      if (!saleData) throw new Error('Sale not found');

      // Void the sale
      const { error: voidError } = await db.sales.void(id, reason, user.id);
      if (voidError) throw voidError;

      // Restore inventory
      if (saleData.items) {
        for (const item of saleData.items) {
          await updateStock(item.product_variant_id, saleData.branch_id, item.quantity, 'IN', `Sale void: ${reason}`);
        }
      }

      await loadSales();
    } catch (error) {
      console.error('Error voiding sale:', error);
      throw error;
    }
  };

  const updateStock = async (
    variantId: string,
    branchId: string,
    quantity: number,
    movementType: 'IN' | 'OUT' | 'LOSS' | 'ADJUST',
    note?: string
  ) => {
    try {
      if (!user) throw new Error('User not authenticated');

      // Get current stock
      const { data: inventoryData, error: inventoryError } = await db.inventory.getByVariantAndBranch(variantId, branchId);
      if (inventoryError) throw inventoryError;

      const previousStock = inventoryData?.current_stock || 0;
      const newStock = movementType === 'OUT' || movementType === 'LOSS' 
        ? previousStock - Math.abs(quantity)
        : previousStock + Math.abs(quantity);

      // Update or insert inventory
      const { error: updateError } = await db.inventory.upsert({
        product_variant_id: variantId,
        branch_id: branchId,
        current_stock: Math.max(0, newStock),
        last_restock_date: movementType === 'IN' ? new Date().toISOString() : undefined,
      });
      if (updateError) throw updateError;

      // Record movement
      const { error: movementError } = await db.movements.create({
        product_variant_id: variantId,
        branch_id: branchId,
        movement_type: movementType,
        quantity: movementType === 'OUT' || movementType === 'LOSS' ? -Math.abs(quantity) : Math.abs(quantity),
        previous_stock: previousStock,
        new_stock: Math.max(0, newStock),
        note,
        user_id: user.id,
      });

      if (movementError) throw movementError;

      await loadInventory();
    } catch (error) {
      console.error('Error updating stock:', error);
      throw error;
    }
  };

  const addBranch = async (branch: Omit<Branch, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { error } = await db.branches.create(branch);
      if (error) throw error;
      await loadBranches();
    } catch (error) {
      console.error('Error adding branch:', error);
      throw error;
    }
  };

  const updateBranch = async (id: string, branch: Partial<Branch>) => {
    try {
      const { error } = await db.branches.update(id, branch);
      if (error) throw error;
      await loadBranches();
    } catch (error) {
      console.error('Error updating branch:', error);
      throw error;
    }
  };

  const deleteBranch = async (id: string) => {
    try {
      const { error } = await db.branches.delete(id);
      if (error) throw error;
      await loadBranches();
    } catch (error) {
      console.error('Error deleting branch:', error);
      throw error;
    }
  };

  const addCustomer = async (customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { error } = await db.customers.create(customer);
      if (error) throw error;
      await loadCustomers();
    } catch (error) {
      console.error('Error adding customer:', error);
      throw error;
    }
  };

  const updateCustomer = async (id: string, customer: Partial<Customer>) => {
    try {
      const { error } = await db.customers.update(id, customer);
      if (error) throw error;
      await loadCustomers();
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  };

  const refreshData = async () => {
    await loadAllData();
  };

  return (
    <DataContext.Provider
      value={{
        branches,
        products,
        variants,
        sales,
        customers,
        inventory,
        selectedBranch,
        loading,
        setSelectedBranch,
        addBranch,
        updateBranch,
        deleteBranch,
        addProduct,
        updateProduct,
        deleteProduct,
        addVariant,
        updateVariant,
        addSale,
        voidSale,
        updateStock,
        addCustomer,
        updateCustomer,
        refreshData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
