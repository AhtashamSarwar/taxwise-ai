import { getDefaultProducts, getProductByIdFromList } from "@/lib/product-store";
import type {
  Deduction,
  FilingType,
  HelpPreference,
  IncomeSource,
  Product,
  QuestionnaireAnswers,
  RecommendationResult,
} from "@/types";
import { DISCLAIMER } from "@/types";

const INCOME_LABELS: Record<IncomeSource, string> = {
  salary: "Salary income",
  student: "Student income",
  investment: "Investment income",
  "capital-gains": "Capital gains",
  rental: "Rental income",
  freelance: "Freelance income",
  "gig-work": "Gig-work income",
  "business-revenue": "Business revenue",
  foreign: "Foreign income",
};

const DEDUCTION_LABELS: Record<Deduction, string> = {
  medical: "Medical expenses",
  donations: "Donations",
  employment: "Employment expenses",
  "home-office": "Home-office expenses",
  vehicle: "Vehicle expenses",
  business: "Business expenses",
  none: "No special deductions",
};

const FILING_LABELS: Record<FilingType, string> = {
  personal: "Personal return",
  "self-employed": "Freelancer / self-employed",
  incorporated: "Incorporated company",
};

const HELP_LABELS: Record<HelpPreference, string> = {
  self: "I want to file myself",
  "expert-help": "I want expert help while filing",
  "expert-file": "I want an expert to file for me",
};

export type ValidationError = { field: string; message: string };

export function validateQuestionnaire(
  answers: QuestionnaireAnswers,
  step?: number
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (step === undefined || step >= 1) {
    if (!answers.filingType) {
      errors.push({ field: "filingType", message: "Please select a filing type." });
    }
  }

  if (step === undefined || step >= 2) {
    if (!answers.incomeSources?.length) {
      errors.push({
        field: "incomeSources",
        message: "Please select at least one income source.",
      });
    }
  }

  if (step === undefined || step >= 3) {
    if (!answers.deductions?.length) {
      errors.push({
        field: "deductions",
        message: "Please select at least one deduction option.",
      });
    }
    if (
      answers.deductions?.includes("none") &&
      answers.deductions.some((d) => d !== "none")
    ) {
      errors.push({
        field: "deductions",
        message:
          '"No special deductions" cannot be selected with other deduction options.',
      });
    }
  }

  if (step === undefined || step >= 4) {
    if (!answers.helpPreference) {
      errors.push({
        field: "helpPreference",
        message: "Please select your help preference.",
      });
    }
  }

  if (
    (step === undefined || step >= 5) &&
    answers.filingType === "incorporated"
  ) {
    if (!answers.companyRevenue) {
      errors.push({
        field: "companyRevenue",
        message: "Please indicate whether the company had revenue.",
      });
    }
  }

  return errors;
}

function buildMatchedInputs(answers: QuestionnaireAnswers): string[] {
  const matched: string[] = [];

  if (answers.filingType) {
    matched.push(FILING_LABELS[answers.filingType]);
  }

  answers.incomeSources?.forEach((s) => matched.push(INCOME_LABELS[s]));
  answers.deductions?.forEach((d) => matched.push(DEDUCTION_LABELS[d]));

  if (answers.helpPreference) {
    matched.push(HELP_LABELS[answers.helpPreference]);
  }

  if (answers.filingType === "incorporated" && answers.companyRevenue) {
    matched.push(
      answers.companyRevenue === "yes"
        ? "Company had revenue"
        : "Company had no revenue"
    );
  }

  return matched;
}

function hasSelfEmployedTriggers(answers: QuestionnaireAnswers): boolean {
  return (
    answers.filingType === "self-employed" ||
    answers.incomeSources.includes("freelance") ||
    answers.incomeSources.includes("gig-work") ||
    answers.incomeSources.includes("business-revenue") ||
    answers.deductions.includes("business") ||
    answers.deductions.includes("home-office") ||
    answers.deductions.includes("vehicle")
  );
}

function hasPremierTriggers(answers: QuestionnaireAnswers): boolean {
  return (
    answers.incomeSources.includes("investment") ||
    answers.incomeSources.includes("capital-gains") ||
    answers.incomeSources.includes("rental") ||
    answers.incomeSources.includes("foreign")
  );
}

function hasDeluxeTriggers(answers: QuestionnaireAnswers): boolean {
  return (
    answers.deductions.includes("medical") ||
    answers.deductions.includes("donations") ||
    answers.deductions.includes("employment")
  );
}

function isSimpleFreeCase(answers: QuestionnaireAnswers): boolean {
  const onlyBasicIncome =
    answers.incomeSources.length > 0 &&
    answers.incomeSources.every((s) => s === "salary" || s === "student");

  const noSpecialDeductions =
    answers.deductions.includes("none") ||
    answers.deductions.length === 0;

  return (
    answers.filingType === "personal" &&
    onlyBasicIncome &&
    noSpecialDeductions &&
    answers.helpPreference === "self" &&
    !hasPremierTriggers(answers) &&
    !hasSelfEmployedTriggers(answers)
  );
}

function resolvePersonalProductId(answers: QuestionnaireAnswers): {
  productId: string;
  reasons: string[];
  confidence: "low" | "medium" | "high";
} {
  const reasons: string[] = [];

  if (answers.helpPreference === "expert-file") {
    reasons.push("You selected that you want an expert to file for you.");
    return { productId: "expert-full-service", reasons, confidence: "high" };
  }

  if (answers.helpPreference === "expert-help") {
    reasons.push("You selected that you want expert help while filing.");
    return { productId: "expert-assist", reasons, confidence: "high" };
  }

  if (hasSelfEmployedTriggers(answers)) {
    if (answers.filingType === "self-employed") {
      reasons.push("You selected freelancer / self-employed filing type.");
    }
    if (answers.incomeSources.includes("freelance")) {
      reasons.push("You selected freelance income.");
    }
    if (answers.incomeSources.includes("gig-work")) {
      reasons.push("You selected gig-work income.");
    }
    if (answers.incomeSources.includes("business-revenue")) {
      reasons.push("You selected business revenue.");
    }
    if (answers.deductions.includes("business")) {
      reasons.push("You selected business expenses.");
    }
    if (answers.deductions.includes("home-office")) {
      reasons.push("You selected home-office expenses.");
    }
    if (answers.deductions.includes("vehicle")) {
      reasons.push("You selected vehicle expenses.");
    }
    return { productId: "self-employed", reasons, confidence: "high" };
  }

  if (hasPremierTriggers(answers)) {
    if (answers.incomeSources.includes("investment")) {
      reasons.push("You selected investment income.");
    }
    if (answers.incomeSources.includes("capital-gains")) {
      reasons.push("You selected capital gains.");
    }
    if (answers.incomeSources.includes("rental")) {
      reasons.push("You selected rental income.");
    }
    if (answers.incomeSources.includes("foreign")) {
      reasons.push("You selected foreign income.");
    }
    return { productId: "premier", reasons, confidence: "high" };
  }

  if (hasDeluxeTriggers(answers)) {
    if (answers.deductions.includes("medical")) {
      reasons.push("You selected medical expenses.");
    }
    if (answers.deductions.includes("donations")) {
      reasons.push("You selected donations.");
    }
    if (answers.deductions.includes("employment")) {
      reasons.push("You selected employment expenses.");
    }
    return { productId: "deluxe", reasons, confidence: "high" };
  }

  if (isSimpleFreeCase(answers)) {
    reasons.push("You have a simple personal tax situation with basic income.");
    reasons.push("No special deductions or complex income sources were selected.");
    return { productId: "free", reasons, confidence: "high" };
  }

  reasons.push(
    "Based on your answers, Free appears suitable as a starting point."
  );
  return { productId: "free", reasons, confidence: "medium" };
}

function getOptionalUpgrade(
  productId: string,
  answers: QuestionnaireAnswers
): RecommendationResult["optionalUpgrade"] | undefined {
  if (productId === "free" && hasDeluxeTriggers(answers)) {
    return {
      productId: "deluxe",
      productName: "Deluxe",
      reason: "Deluxe supports the deductions you selected.",
    };
  }

  if (
    (productId === "free" || productId === "deluxe") &&
    hasPremierTriggers(answers)
  ) {
    return {
      productId: "premier",
      productName: "Premier",
      reason: "Premier supports investment, rental, or foreign income.",
    };
  }

  if (
    productId !== "self-employed" &&
    productId !== "expert-assist" &&
    productId !== "expert-full-service" &&
    hasSelfEmployedTriggers(answers)
  ) {
    return {
      productId: "self-employed",
      productName: "Self-Employed",
      reason: "Self-Employed supports freelance and business-related expenses.",
    };
  }

  return undefined;
}

function resolveProduct(
  productId: string,
  productList: Product[]
): Product {
  const product = getProductByIdFromList(productId, productList);
  if (!product) {
    throw new Error(`Product not found: ${productId}`);
  }
  return product;
}

export function getRecommendation(
  answers: QuestionnaireAnswers,
  productList: Product[] = getDefaultProducts()
): RecommendationResult {
  const warnings: string[] = [];
  const matchedInputs = buildMatchedInputs(answers);

  let productId: string;
  let reasons: string[];
  let confidence: "low" | "medium" | "high";

  if (answers.filingType === "incorporated") {
    if (answers.companyRevenue === "no") {
      productId = "nil-corporate-return";
      reasons = [
        "You selected an incorporated company with no revenue.",
        "Nil Corporate Return is designed for no-revenue company filings.",
      ];
      confidence = "high";
    } else {
      productId = "business-corporate";
      reasons = [
        "You selected an incorporated company with revenue.",
        "Business Corporate supports corporate tax return filing.",
      ];
      confidence = "high";
    }

    if (
      answers.helpPreference === "expert-help" ||
      answers.helpPreference === "expert-file"
    ) {
      warnings.push(
        "Expert personal tax products do not apply to incorporated company filing. Corporate products were recommended instead."
      );
    }
  } else {
    const result = resolvePersonalProductId(answers);
    productId = result.productId;
    reasons = result.reasons;
    confidence = result.confidence;

    const matched = resolveProduct(productId, productList);
    reasons.push(
      `${matched.name} supports the features relevant to your selections.`
    );
  }

  const product = resolveProduct(productId, productList);

  const optionalUpgrade =
    answers.filingType !== "incorporated"
      ? getOptionalUpgrade(productId, answers)
      : undefined;

  if (
    answers.deductions.includes("none") &&
    answers.deductions.some((d) => d !== "none")
  ) {
    warnings.push(
      'You selected both "No special deductions" and other deductions. Other deductions were used for the recommendation.'
    );
  }

  return {
    recommendedProductId: product.id,
    recommendedProductName: product.name,
    price: product.price,
    confidence,
    reasons,
    matchedInputs,
    optionalUpgrade,
    warnings: warnings.length ? warnings : undefined,
    disclaimer: DISCLAIMER,
  };
}
