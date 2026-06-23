import Link from "next/link";
import { getAllProducts } from "@/data/products";
import { ProductCard } from "@/components/products/ProductCard";
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Shield,
  Sparkles,
  Table2,
} from "lucide-react";

const howItWorks = [
  {
    title: "Answer a few questions",
    description: "Tell us about your filing type, income, and deductions.",
  },
  {
    title: "Get a smart recommendation",
    description: "Our engine matches your answers to the right product.",
  },
  {
    title: "Compare and choose confidently",
    description: "Review features, compare plans, or ask our AI assistant.",
  },
];

const faqs = [
  {
    q: "Is this real tax advice?",
    a: "No. This app provides general product guidance only and is not tax, legal, or financial advice.",
  },
  {
    q: "Can I compare all products?",
    a: "Yes. Visit the Compare page to see features side by side across all plans.",
  },
  {
    q: "What if I need expert help?",
    a: "Expert Assist and Expert Full Service products are recommended when you want expert support.",
  },
];

export default function HomePage() {
  const previewProducts = getAllProducts().slice(0, 4);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur">
              <Sparkles className="h-4 w-4" />
              AI-Powered Product Guidance
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Find the right tax software for your situation
            </h1>
            <p className="mt-6 text-lg text-brand-100">
              Answer a few questions, compare products, and get a personalized
              recommendation — powered by structured product rules and an AI
              assistant.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/recommend"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50"
              >
                Find my product
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                <Table2 className="h-5 w-5" />
                Compare products
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Popular Products</h2>
          <p className="mt-2 text-slate-600">
            Explore our range of personal, expert, and corporate tax solutions.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {previewProducts.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/products"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            View all products →
          </Link>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-slate-900">
            How it works
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {howItWorks.map((item, i) => (
              <div key={item.title} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
                  {i + 1}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Shield className="h-8 w-8 text-brand-600" />
            <h3 className="mt-4 font-semibold">Rule-based recommendations</h3>
            <p className="mt-2 text-sm text-slate-600">
              Recommendations follow a clear priority order defined in product
              configuration.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <CheckCircle2 className="h-8 w-8 text-brand-600" />
            <h3 className="mt-4 font-semibold">Transparent results</h3>
            <p className="mt-2 text-sm text-slate-600">
              Every recommendation includes reasons, matched inputs, and
              disclaimers.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <HelpCircle className="h-8 w-8 text-brand-600" />
            <h3 className="mt-4 font-semibold">AI assistant support</h3>
            <p className="mt-2 text-sm text-slate-600">
              Ask natural language questions and get answers grounded in product
              data.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-slate-900">FAQ</h2>
          <div className="mt-10 space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <summary className="cursor-pointer font-semibold text-slate-900">
                  {faq.q}
                </summary>
                <p className="mt-3 text-sm text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
