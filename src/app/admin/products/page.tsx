import { AdminProductEditor } from "@/components/admin/AdminProductEditor";

export default function AdminProductsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold">Admin — Product Config</h1>
        <p className="mt-3 text-muted">
          Edit product configuration locally, validate schema, and export or
          import JSON. Changes are saved in your browser.
        </p>
      </div>
      <div className="mt-10">
        <AdminProductEditor />
      </div>
    </div>
  );
}
