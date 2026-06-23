"use client";

import { COMPARISON_FEATURES, FEATURE_LABELS } from "@/data/products";
import { useProducts } from "@/context/ProductContext";
import { formatPrice } from "@/lib/utils";
import { Check, X } from "lucide-react";

export function CompareTable() {
  const { products } = useProducts();

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50">
            <th className="sticky left-0 z-10 bg-slate-50 px-4 py-4 font-semibold dark:bg-slate-800/50">
              Feature
            </th>
            {products.map((product) => (
              <th
                key={product.id}
                className="min-w-[8rem] px-4 py-4 text-center font-semibold"
              >
                <div>{product.name}</div>
                <div className="mt-1 text-brand-600 dark:text-brand-400">
                  {formatPrice(product.price)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-100 dark:border-slate-800">
            <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium dark:bg-slate-900">
              Price
            </td>
            {products.map((product) => (
              <td key={product.id} className="px-4 py-3 text-center">
                {formatPrice(product.price)}
              </td>
            ))}
          </tr>
          {COMPARISON_FEATURES.map((feature) => (
            <tr key={feature} className="border-b border-slate-100 dark:border-slate-800">
              <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium dark:bg-slate-900">
                {FEATURE_LABELS[feature]}
              </td>
              {products.map((product) => (
                <td key={product.id} className="px-4 py-3 text-center">
                  {product.supports[feature] ? (
                    <Check className="mx-auto h-5 w-5 text-emerald-500" />
                  ) : (
                    <X className="mx-auto h-5 w-5 text-slate-300 dark:text-slate-600" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
