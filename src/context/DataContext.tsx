import { createContext, useContext, useState, ReactNode } from 'react';
import { Product, Branch, Sale } from '../types';
import { mockProducts, mockBranches, mockSales } from '../data/mockData';

interface DataContextType {
  products: Product[];
  branches: Branch[];
  sales: Sale[];
  selectedBranch: string | null;
  setSelectedBranch: (branchId: string | null) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addBranch: (branch: Omit<Branch, 'id'>) => void;
  updateBranch: (id: string, branch: Partial<Branch>) => void;
  addSale: (sale: Omit<Sale, 'id'>) => void;
  updateStock: (productId: string, branchId: string, quantity: number) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [branches, setBranches] = useState<Branch[]>(mockBranches);
  const [sales, setSales] = useState<Sale[]>(mockSales);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
    };
    setProducts([...products, newProduct]);
  };

  const updateProduct = (id: string, updatedProduct: Partial<Product>) => {
    setProducts(products.map((p) => (p.id === id ? { ...p, ...updatedProduct } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  const addBranch = (branch: Omit<Branch, 'id'>) => {
    const newBranch: Branch = {
      ...branch,
      id: Date.now().toString(),
    };
    setBranches([...branches, newBranch]);
  };

  const updateBranch = (id: string, updatedBranch: Partial<Branch>) => {
    setBranches(branches.map((b) => (b.id === id ? { ...b, ...updatedBranch } : b)));
  };

  const addSale = (sale: Omit<Sale, 'id'>) => {
    const newSale: Sale = {
      ...sale,
      id: Date.now().toString(),
    };
    setSales([newSale, ...sales]);
  };

  const updateStock = (productId: string, branchId: string, quantity: number) => {
    setProducts(
      products.map((p) =>
        p.id === productId
          ? {
              ...p,
              stockByBranch: {
                ...p.stockByBranch,
                [branchId]: (p.stockByBranch[branchId] || 0) - quantity,
              },
            }
          : p
      )
    );
  };

  return (
    <DataContext.Provider
      value={{
        products,
        branches,
        sales,
        selectedBranch,
        setSelectedBranch,
        addProduct,
        updateProduct,
        deleteProduct,
        addBranch,
        updateBranch,
        addSale,
        updateStock,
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
