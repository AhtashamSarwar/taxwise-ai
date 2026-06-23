"use client";

import { ProductProvider } from "@/context/ProductContext";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ProductProvider>{children}</ProductProvider>
    </ThemeProvider>
  );
}
