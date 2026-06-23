import { RecommendationWizard } from "@/components/recommend/RecommendationWizard";

export default function RecommendPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-4xl font-bold text-slate-900">Find My Product</h1>
        <p className="mt-3 text-slate-600">
          Answer a few questions and we&apos;ll recommend the best tax software
          for your situation.
        </p>
      </div>
      <RecommendationWizard />
    </div>
  );
}
