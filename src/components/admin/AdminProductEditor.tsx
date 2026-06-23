"use client";

import { useRef, useState } from "react";
import { FEATURE_LABELS } from "@/data/products";
import { useProducts } from "@/context/ProductContext";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { Product, ProductSupports, ProductType } from "@/types";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  RotateCcw,
  Save,
  Upload,
  XCircle,
} from "lucide-react";

const SUPPORT_KEYS = Object.keys(FEATURE_LABELS) as (keyof ProductSupports)[];

export function AdminProductEditor() {
  const {
    products,
    isCustomized,
    updateProduct,
    resetToDefaults,
    importProducts,
    exportJSON,
    validationErrors,
  } = useProducts();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<Product>>({});
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function startEdit(product: Product) {
    setEditingId(product.id);
    setDraft({ ...product });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft({});
  }

  function saveEdit() {
    if (!editingId) return;
    const errors = updateProduct(editingId, draft);
    if (errors.length === 0) {
      setEditingId(null);
      setDraft({});
    }
  }

  function handleExport() {
    const blob = new Blob([exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "taxwise-products.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const json = event.target?.result as string;
      const result = importProducts(json);
      if (result.success) {
        setImportSuccess(true);
        setImportError(null);
        setTimeout(() => setImportSuccess(false), 3000);
      } else {
        setImportError(result.errors.join(" "));
        setImportSuccess(false);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {isCustomized && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
            Using customized config
          </span>
        )}
        <Button variant="outline" onClick={handleExport} className="gap-2">
          <Download className="h-4 w-4" />
          Export JSON
        </Button>
        <Button
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="gap-2"
        >
          <Upload className="h-4 w-4" />
          Import JSON
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImportFile}
        />
        <Button variant="secondary" onClick={resetToDefaults} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Reset to Defaults
        </Button>
      </div>

      {importError && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {importError}
        </div>
      )}

      {importSuccess && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          Products imported successfully.
        </div>
      )}

      <div className="mt-10 space-y-6">
        {products.map((product) => {
          const isEditing = editingId === product.id;
          const current = isEditing ? ({ ...product, ...draft } as Product) : product;
          const errors = validationErrors[product.id] ?? [];

          const supported = Object.entries(current.supports)
            .filter(([, v]) => v)
            .map(([k]) => FEATURE_LABELS[k as keyof typeof FEATURE_LABELS]);

          const unsupported = Object.entries(current.supports)
            .filter(([, v]) => !v)
            .map(([k]) => FEATURE_LABELS[k as keyof typeof FEATURE_LABELS]);

          return (
            <article
              key={product.id}
              className="card rounded-2xl p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-xs font-mono text-muted">ID: {product.id}</p>
                  {isEditing ? (
                    <div className="mt-2 space-y-3">
                      <input
                        className="input-field w-full"
                        value={draft.name ?? ""}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, name: e.target.value }))
                        }
                        placeholder="Product name"
                      />
                      <input
                        type="number"
                        className="input-field w-32"
                        value={draft.price ?? 0}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            price: Number(e.target.value),
                          }))
                        }
                      />
                      <select
                        className="input-field"
                        value={draft.productType ?? product.productType}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            productType: e.target.value as ProductType,
                          }))
                        }
                      >
                        <option value="personal">Personal</option>
                        <option value="expert">Expert</option>
                        <option value="corporate">Corporate</option>
                      </select>
                      <textarea
                        className="input-field w-full"
                        rows={2}
                        value={draft.description ?? ""}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Description"
                      />
                      <textarea
                        className="input-field w-full"
                        rows={2}
                        value={draft.bestFor ?? ""}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, bestFor: e.target.value }))
                        }
                        placeholder="Best for"
                      />
                    </div>
                  ) : (
                    <>
                      <h2 className="mt-1 text-2xl font-bold">{product.name}</h2>
                      <p className="mt-1 text-lg font-semibold text-brand-600">
                        {formatPrice(product.price, product.currency)}
                      </p>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  {isEditing ? (
                    <>
                      <Button onClick={saveEdit} className="gap-2">
                        <Save className="h-4 w-4" />
                        Save
                      </Button>
                      <Button variant="outline" onClick={cancelEdit}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" onClick={() => startEdit(product)}>
                      Edit
                    </Button>
                  )}
                </div>
              </div>

              {!isEditing && (
                <>
                  <p className="mt-4 text-sm text-muted">{product.description}</p>
                  <p className="mt-2 text-sm">
                    <span className="font-semibold">Best for:</span> {product.bestFor}
                  </p>
                </>
              )}

              {isEditing && (
                <div className="mt-4">
                  <h3 className="mb-3 text-sm font-semibold">Feature Support</h3>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {SUPPORT_KEYS.map((key) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={current.supports[key]}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              supports: {
                                ...product.supports,
                                ...d.supports,
                                [key]: e.target.checked,
                              },
                            }))
                          }
                          className="rounded text-brand-600"
                        />
                        {FEATURE_LABELS[key]}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {errors.length > 0 && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
                  {errors.map((err) => (
                    <p key={err}>{err}</p>
                  ))}
                </div>
              )}

              {!isEditing && (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Supported Features
                    </h3>
                    <ul className="mt-3 space-y-1">
                      {supported.map((f) => (
                        <li key={f} className="text-sm text-muted">
                          • {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="flex items-center gap-2 font-semibold text-red-600 dark:text-red-400">
                      <XCircle className="h-4 w-4" />
                      Unsupported Features
                    </h3>
                    <ul className="mt-3 space-y-1">
                      {unsupported.map((f) => (
                        <li key={f} className="text-sm text-muted">
                          • {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
