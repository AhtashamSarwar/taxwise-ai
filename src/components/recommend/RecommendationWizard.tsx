"use client";

import { useEffect, useState } from "react";
import type {
  CompanyRevenue,
  Deduction,
  FilingType,
  HelpPreference,
  IncomeSource,
  QuestionnaireAnswers,
  RecommendationResult,
} from "@/types";
import { validateQuestionnaire } from "@/lib/recommendation-engine";
import { WIZARD_STORAGE_KEY } from "@/lib/product-store";
import { useProducts } from "@/context/ProductContext";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import { AlertCircle, ArrowLeft, ArrowRight, RotateCcw, Sparkles } from "lucide-react";

const STEPS = [
  { id: 1, title: "Filing Type" },
  { id: 2, title: "Income Sources" },
  { id: 3, title: "Deductions" },
  { id: 4, title: "Help Preference" },
  { id: 5, title: "Company Revenue" },
  { id: 6, title: "Result" },
];

const initialAnswers: QuestionnaireAnswers = {
  incomeSources: [],
  deductions: [],
};

type WizardState = {
  step: number;
  answers: QuestionnaireAnswers;
  result: RecommendationResult | null;
};

export function RecommendationWizard() {
  const { products } = useProducts();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>(initialAnswers);
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WIZARD_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as WizardState;
        setStep(saved.step ?? 1);
        setAnswers(saved.answers ?? initialAnswers);
        setResult(saved.result ?? null);
      }
    } catch {
      // ignore invalid stored state
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    const state: WizardState = { step, answers, result };
    localStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify(state));
  }, [step, answers, result, restored]);

  const showCompanyStep = answers.filingType === "incorporated";
  const visibleSteps = showCompanyStep ? STEPS : STEPS.filter((s) => s.id !== 5);
  const totalSteps = visibleSteps.length;
  const currentVisibleIndex = visibleSteps.findIndex((s) => s.id === step);
  const progress = ((currentVisibleIndex + 1) / totalSteps) * 100;

  function toggleIncome(source: IncomeSource) {
    setAnswers((prev) => ({
      ...prev,
      incomeSources: prev.incomeSources.includes(source)
        ? prev.incomeSources.filter((s) => s !== source)
        : [...prev.incomeSources, source],
    }));
  }

  function toggleDeduction(deduction: Deduction) {
    setAnswers((prev) => {
      if (deduction === "none") {
        return { ...prev, deductions: ["none"] };
      }
      const withoutNone = prev.deductions.filter((d) => d !== "none");
      return {
        ...prev,
        deductions: withoutNone.includes(deduction)
          ? withoutNone.filter((d) => d !== deduction)
          : [...withoutNone, deduction],
      };
    });
  }

  async function handleNext() {
    const stepErrors = validateQuestionnaire(answers, step);
    if (stepErrors.length) {
      setErrors(stepErrors.map((e) => e.message));
      return;
    }
    setErrors([]);

    if (step === 4 && !showCompanyStep) {
      await submitRecommendation();
      return;
    }

    if (step === 5) {
      await submitRecommendation();
      return;
    }

    if (step === 4 && showCompanyStep) {
      setStep(5);
      return;
    }

    setStep((s) => s + 1);
  }

  function handleBack() {
    setErrors([]);
    if (step === 6 && !showCompanyStep) {
      setStep(4);
      setResult(null);
      return;
    }
    if (step === 6) {
      setStep(5);
      setResult(null);
      return;
    }
    setStep((s) => Math.max(1, s - 1));
  }

  async function submitRecommendation() {
    setLoading(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, products }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors?.map((e: { message: string }) => e.message) || ["Validation failed"]);
        return;
      }
      setResult(data);
      setStep(6);
    } catch {
      setErrors(["Failed to get recommendation. Please try again."]);
    } finally {
      setLoading(false);
    }
  }

  function handleRestart() {
    setAnswers(initialAnswers);
    setStep(1);
    setResult(null);
    setErrors([]);
    localStorage.removeItem(WIZARD_STORAGE_KEY);
  }

  const cardClass = "card rounded-2xl p-8 shadow-sm";
  const optionClass = (selected: boolean) =>
    `flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
      selected
        ? "border-brand-600 bg-brand-50 dark:bg-brand-900/30"
        : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"
    }`;

  return (
    <div className="mx-auto max-w-3xl">
      {step < 6 && (
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm text-muted">
            <span>
              Step {currentVisibleIndex + 1} of {totalSteps}
            </span>
            <span>{visibleSteps[currentVisibleIndex]?.title}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          <ul className="space-y-1">
            {errors.map((error) => (
              <li key={error} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 1 && (
        <section className={cardClass}>
          <h2 className="text-2xl font-bold">What are you filing for?</h2>
          <div className="mt-6 space-y-3">
            {[
              { value: "personal" as FilingType, label: "Personal return" },
              { value: "self-employed" as FilingType, label: "Freelancer / self-employed" },
              { value: "incorporated" as FilingType, label: "Incorporated company" },
            ].map((option) => (
              <label
                key={option.value}
                className={optionClass(answers.filingType === option.value)}
              >
                <input
                  type="radio"
                  name="filingType"
                  checked={answers.filingType === option.value}
                  onChange={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      filingType: option.value,
                      companyRevenue: undefined,
                    }))
                  }
                  className="h-4 w-4 text-brand-600"
                />
                <span className="font-medium">{option.label}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold">Which income sources apply to you?</h2>
          <p className="mt-2 text-sm text-slate-600">Select all that apply.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["salary", "Salary income"],
                ["student", "Student income"],
                ["investment", "Investment income"],
                ["capital-gains", "Capital gains"],
                ["rental", "Rental income"],
                ["freelance", "Freelance income"],
                ["gig-work", "Gig-work income"],
                ["business-revenue", "Business revenue"],
                ["foreign", "Foreign income"],
              ] as [IncomeSource, string][]
            ).map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                  answers.incomeSources.includes(value)
                    ? "border-brand-600 bg-brand-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={answers.incomeSources.includes(value)}
                  onChange={() => toggleIncome(value)}
                  className="h-4 w-4 rounded text-brand-600"
                />
                <span className="text-sm font-medium">{label}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold">Which deductions or expenses apply?</h2>
          <p className="mt-2 text-sm text-slate-600">Select all that apply.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["medical", "Medical expenses"],
                ["donations", "Donations"],
                ["employment", "Employment expenses"],
                ["home-office", "Home-office expenses"],
                ["vehicle", "Vehicle expenses"],
                ["business", "Business expenses"],
                ["none", "No special deductions"],
              ] as [Deduction, string][]
            ).map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                  answers.deductions.includes(value)
                    ? "border-brand-600 bg-brand-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={answers.deductions.includes(value)}
                  onChange={() => toggleDeduction(value)}
                  className="h-4 w-4 rounded text-brand-600"
                />
                <span className="text-sm font-medium">{label}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold">How much help do you want?</h2>
          <div className="mt-6 space-y-3">
            {(
              [
                ["self", "I want to file myself"],
                ["expert-help", "I want expert help while filing"],
                ["expert-file", "I want an expert to file for me"],
              ] as [HelpPreference, string][]
            ).map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                  answers.helpPreference === value
                    ? "border-brand-600 bg-brand-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="helpPreference"
                  checked={answers.helpPreference === value}
                  onChange={() =>
                    setAnswers((prev) => ({ ...prev, helpPreference: value }))
                  }
                  className="h-4 w-4 text-brand-600"
                />
                <span className="font-medium">{label}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {step === 5 && showCompanyStep && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold">Did the company have revenue?</h2>
          <div className="mt-6 space-y-3">
            {(
              [
                ["yes", "Yes, company had revenue"],
                ["no", "No, company had no revenue"],
              ] as [CompanyRevenue, string][]
            ).map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                  answers.companyRevenue === value
                    ? "border-brand-600 bg-brand-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="companyRevenue"
                  checked={answers.companyRevenue === value}
                  onChange={() =>
                    setAnswers((prev) => ({ ...prev, companyRevenue: value }))
                  }
                  className="h-4 w-4 text-brand-600"
                />
                <span className="font-medium">{label}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {step === 6 && result && (
        <section className="rounded-2xl border border-brand-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-brand-600">
            <Sparkles className="h-6 w-6" />
            <span className="text-sm font-semibold uppercase tracking-wide">
              Your Recommendation
            </span>
          </div>
          <h2 className="mt-4 text-3xl font-bold text-slate-900">
            {result.recommendedProductName}
          </h2>
          <p className="mt-2 text-2xl font-bold text-brand-600">
            {formatPrice(result.price)}
          </p>
          <p className="mt-1 text-sm capitalize text-slate-500">
            Confidence: {result.confidence}
          </p>

          <div className="mt-6">
            <h3 className="font-semibold text-slate-900">Why this product?</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {result.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <h3 className="font-semibold text-slate-900">Matched your answers</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.matchedInputs.map((input) => (
                <span
                  key={input}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  {input}
                </span>
              ))}
            </div>
          </div>

          {result.optionalUpgrade && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h3 className="font-semibold text-amber-900">Optional upgrade</h3>
              <p className="mt-1 text-sm text-amber-800">
                <strong>{result.optionalUpgrade.productName}</strong> —{" "}
                {result.optionalUpgrade.reason}
              </p>
            </div>
          )}

          {result.warnings && (
            <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-4">
              <h3 className="font-semibold text-orange-900">Warnings</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-orange-800">
                {result.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
            {result.disclaimer}
          </p>

          <Button onClick={handleRestart} variant="outline" className="mt-6 gap-2">
            <RotateCcw className="h-4 w-4" />
            Start Over
          </Button>
        </section>
      )}

      {step < 6 && (
        <div className="mt-8 flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button onClick={handleNext} disabled={loading} className="gap-2">
            {loading ? "Processing..." : step === 4 && !showCompanyStep ? "Get Result" : step === 5 ? "Get Result" : "Next"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      )}
    </div>
  );
}
