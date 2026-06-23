export type ProductSupports = {
  salaryIncome: boolean;
  studentIncome: boolean;
  medicalExpenses: boolean;
  donations: boolean;
  employmentExpenses: boolean;
  investmentIncome: boolean;
  capitalGains: boolean;
  foreignIncome: boolean;
  rentalIncome: boolean;
  freelanceIncome: boolean;
  gigWorkIncome: boolean;
  businessExpenses: boolean;
  homeOfficeExpenses: boolean;
  vehicleExpenses: boolean;
  expertHelp: boolean;
  fullService: boolean;
  corporateFiling: boolean;
  nilCorporateReturn: boolean;
};

export type ProductType = "personal" | "expert" | "corporate";

export type Product = {
  id: string;
  name: string;
  price: number;
  currency: "CAD";
  description: string;
  bestFor: string;
  productType: ProductType;
  supports: ProductSupports;
};

export type FilingType = "personal" | "self-employed" | "incorporated";

export type IncomeSource =
  | "salary"
  | "student"
  | "investment"
  | "capital-gains"
  | "rental"
  | "freelance"
  | "gig-work"
  | "business-revenue"
  | "foreign";

export type Deduction =
  | "medical"
  | "donations"
  | "employment"
  | "home-office"
  | "vehicle"
  | "business"
  | "none";

export type HelpPreference = "self" | "expert-help" | "expert-file";

export type CompanyRevenue = "yes" | "no";

export type QuestionnaireAnswers = {
  filingType?: FilingType;
  incomeSources: IncomeSource[];
  deductions: Deduction[];
  helpPreference?: HelpPreference;
  companyRevenue?: CompanyRevenue;
};

export type Confidence = "low" | "medium" | "high";

export type RecommendationResult = {
  recommendedProductId: string;
  recommendedProductName: string;
  price: number;
  confidence: Confidence;
  reasons: string[];
  matchedInputs: string[];
  optionalUpgrade?: {
    productId: string;
    productName: string;
    reason: string;
  };
  warnings?: string[];
  disclaimer: string;
};

export type AssistantResponse = {
  answer: string;
  recommendedProduct?: string;
  confidence: Confidence;
  reasons: string[];
  disclaimer: string;
};

export const DISCLAIMER =
  "This recommendation provides general product guidance only and is not tax, legal, or financial advice.";

export const ASSISTANT_DISCLAIMER =
  "This is general product guidance only and is not tax, legal, or financial advice. Please consult a qualified tax professional for tax advice.";
