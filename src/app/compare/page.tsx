import { CompareTable } from "@/components/compare/CompareTable";

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="section-title">Compare Products</h1>
        <p className="mt-3 text-muted">
          Side-by-side comparison of features across all tax software plans.
        </p>
      </div>
      <div className="mt-10">
        <CompareTable />
      </div>
    </div>
  );
}
