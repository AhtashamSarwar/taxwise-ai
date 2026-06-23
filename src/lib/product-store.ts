import { products as defaultProducts } from "@/data/products";
import type { Product, ProductSupports } from "@/types";

export const PRODUCTS_STORAGE_KEY = "taxwise-products";
export const WIZARD_STORAGE_KEY = "taxwise-wizard-state";
export const THEME_STORAGE_KEY = "taxwise-theme";

const SUPPORT_KEYS: (keyof ProductSupports)[] = [
  "salaryIncome",
  "studentIncome",
  "medicalExpenses",
  "donations",
  "employmentExpenses",
  "investmentIncome",
  "capitalGains",
  "foreignIncome",
  "rentalIncome",
  "freelanceIncome",
  "gigWorkIncome",
  "businessExpenses",
  "homeOfficeExpenses",
  "vehicleExpenses",
  "expertHelp",
  "fullService",
  "corporateFiling",
  "nilCorporateReturn",
];

export function getDefaultProducts(): Product[] {
  return defaultProducts;
}

export function getProductByIdFromList(
  id: string,
  productList: Product[]
): Product | undefined {
  return productList.find((p) => p.id === id);
}

export function validateProduct(
  product: unknown,
  index?: number
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const prefix = index !== undefined ? `Product ${index + 1}: ` : "";

  if (!product || typeof product !== "object") {
    return { valid: false, errors: [`${prefix}Must be an object.`] };
  }

  const p = product as Partial<Product>;

  if (!p.id || typeof p.id !== "string") {
    errors.push(`${prefix}Missing or invalid id.`);
  }
  if (!p.name || typeof p.name !== "string") {
    errors.push(`${prefix}Missing or invalid name.`);
  }
  if (typeof p.price !== "number" || p.price < 0) {
    errors.push(`${prefix}Price must be a non-negative number.`);
  }
  if (p.currency !== "CAD") {
    errors.push(`${prefix}Currency must be CAD.`);
  }
  if (!p.description || typeof p.description !== "string") {
    errors.push(`${prefix}Missing description.`);
  }
  if (!p.bestFor || typeof p.bestFor !== "string") {
    errors.push(`${prefix}Missing bestFor.`);
  }
  if (!["personal", "expert", "corporate"].includes(p.productType as string)) {
    errors.push(`${prefix}Invalid productType.`);
  }
  if (!p.supports || typeof p.supports !== "object") {
    errors.push(`${prefix}Missing supports object.`);
  } else {
    for (const key of SUPPORT_KEYS) {
      if (typeof p.supports[key] !== "boolean") {
        errors.push(`${prefix}supports.${key} must be a boolean.`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateProducts(
  data: unknown
): { valid: boolean; errors: string[]; products?: Product[] } {
  if (!Array.isArray(data)) {
    return { valid: false, errors: ["Products must be an array."] };
  }

  const allErrors: string[] = [];
  const ids = new Set<string>();

  data.forEach((product, index) => {
    const result = validateProduct(product, index);
    allErrors.push(...result.errors);

    const p = product as Product;
    if (p.id) {
      if (ids.has(p.id)) {
        allErrors.push(`Duplicate product id: ${p.id}`);
      }
      ids.add(p.id);
    }
  });

  if (allErrors.length > 0) {
    return { valid: false, errors: allErrors };
  }

  return { valid: true, errors: [], products: data as Product[] };
}

export function loadStoredProducts(): Product[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const result = validateProducts(parsed);
    return result.valid && result.products ? result.products : null;
  } catch {
    return null;
  }
}

export function saveStoredProducts(products: Product[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
}

export function clearStoredProducts(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PRODUCTS_STORAGE_KEY);
}

export function exportProductsJSON(products: Product[]): string {
  return JSON.stringify(products, null, 2);
}

export function parseImportedProducts(json: string): {
  valid: boolean;
  errors: string[];
  products?: Product[];
} {
  try {
    const parsed = JSON.parse(json);
    return validateProducts(parsed);
  } catch {
    return { valid: false, errors: ["Invalid JSON format."] };
  }
}
