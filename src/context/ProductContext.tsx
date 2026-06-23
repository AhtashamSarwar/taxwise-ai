"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  clearStoredProducts,
  exportProductsJSON,
  getDefaultProducts,
  loadStoredProducts,
  parseImportedProducts,
  saveStoredProducts,
  validateProduct,
} from "@/lib/product-store";
import type { Product } from "@/types";

type ProductContextValue = {
  products: Product[];
  isCustomized: boolean;
  updateProduct: (id: string, updates: Partial<Product>) => string[];
  resetToDefaults: () => void;
  importProducts: (json: string) => { success: boolean; errors: string[] };
  exportJSON: () => string;
  validationErrors: Record<string, string[]>;
};

const ProductContext = createContext<ProductContextValue | null>(null);

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(getDefaultProducts());
  const [isCustomized, setIsCustomized] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    const stored = loadStoredProducts();
    if (stored) {
      setProducts(stored);
      setIsCustomized(true);
    }
  }, []);

  const persist = useCallback((next: Product[]) => {
    setProducts(next);
    saveStoredProducts(next);
    setIsCustomized(true);
  }, []);

  const updateProduct = useCallback(
    (id: string, updates: Partial<Product>) => {
      const next = products.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      );
      const updated = next.find((p) => p.id === id);
      if (!updated) return ["Product not found."];

      const { errors } = validateProduct(updated);
      if (errors.length) {
        setValidationErrors((prev) => ({ ...prev, [id]: errors }));
        return errors;
      }

      setValidationErrors((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      persist(next);
      return [];
    },
    [products, persist]
  );

  const resetToDefaults = useCallback(() => {
    const defaults = getDefaultProducts();
    setProducts(defaults);
    clearStoredProducts();
    setIsCustomized(false);
    setValidationErrors({});
  }, []);

  const importProducts = useCallback((json: string) => {
    const result = parseImportedProducts(json);
    if (!result.valid || !result.products) {
      return { success: false, errors: result.errors };
    }
    persist(result.products);
    setValidationErrors({});
    return { success: true, errors: [] };
  }, [persist]);

  const exportJSON = useCallback(() => exportProductsJSON(products), [products]);

  const value = useMemo(
    () => ({
      products,
      isCustomized,
      updateProduct,
      resetToDefaults,
      importProducts,
      exportJSON,
      validationErrors,
    }),
    [
      products,
      isCustomized,
      updateProduct,
      resetToDefaults,
      importProducts,
      exportJSON,
      validationErrors,
    ]
  );

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) {
    throw new Error("useProducts must be used within ProductProvider");
  }
  return ctx;
}
