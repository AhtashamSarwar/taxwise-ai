import { AssistantChat } from "@/components/assistant/AssistantChat";

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-4xl font-bold text-slate-900">AI Assistant</h1>
        <p className="mt-3 text-slate-600">
          Ask product-selection questions and get answers grounded in our product
          rules and configuration.
        </p>
      </div>
      <AssistantChat />
    </div>
  );
}
