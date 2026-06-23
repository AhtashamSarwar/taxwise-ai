import Link from "next/link";
import type { Product } from "@/types";
import { FEATURE_LABELS } from "@/data/products";
import { formatPrice } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

type ProductCardProps = {
  product: Product;
  compact?: boolean;
};

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const supportedFeatures = Object.entries(product.supports)
    .filter(([, value]) => value)
    .map(([key]) => FEATURE_LABELS[key as keyof typeof FEATURE_LABELS])
    .slice(0, compact ? 4 : 6);

  return (
    <article className="card flex h-full flex-col rounded-2xl p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold">{product.name}</h3>
          <p className="mt-1 text-2xl font-bold text-brand-600">
            {formatPrice(product.price, product.currency)}
          </p>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium capitalize text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
          {product.productType}
        </span>
      </div>

      <p className="mt-4 text-sm text-muted">{product.description}</p>
      <p className="mt-2 text-sm font-medium">
        Best for: {product.bestFor}
      </p>

      <ul className="mt-4 flex-1 space-y-2">
        {supportedFeatures.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-muted">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            {feature}
          </li>
        ))}
      </ul>

      <Link
        href="/recommend"
        className="mt-6 inline-flex items-center justify-center rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
      >
        Choose This Plan
      </Link>
    </article>
  );
}
