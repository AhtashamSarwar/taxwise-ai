import { getDefaultProducts, getProductByIdFromList } from "@/lib/product-store";
import type { Product } from "@/types";
import type { AssistantResponse, Confidence } from "@/types";
import { ASSISTANT_DISCLAIMER } from "@/types";
import { getRecommendation, validateQuestionnaire } from "@/lib/recommendation-engine";
import type {
  Deduction,
  FilingType,
  HelpPreference,
  IncomeSource,
  QuestionnaireAnswers,
} from "@/types";

const UNSAFE_PATTERNS = [
  /guarantee.*refund/i,
  /guaranteed.*refund/i,
  /definitely qualify/i,
  /tax authority will accept/i,
  /legal advice/i,
  /professional tax advice/i,
  /you must use/i,
  /will get a refund/i,
  /guarantee.*deduction/i,
];

const KEYWORD_MAP: Record<string, { field: keyof QuestionnaireAnswers; value: string }> = {
  salary: { field: "incomeSources", value: "salary" },
  student: { field: "incomeSources", value: "student" },
  investment: { field: "incomeSources", value: "investment" },
  "capital gain": { field: "incomeSources", value: "capital-gains" },
  rental: { field: "incomeSources", value: "rental" },
  freelance: { field: "incomeSources", value: "freelance" },
  freelancer: { field: "incomeSources", value: "freelance" },
  "gig work": { field: "incomeSources", value: "gig-work" },
  "gig-work": { field: "incomeSources", value: "gig-work" },
  "business revenue": { field: "incomeSources", value: "business-revenue" },
  foreign: { field: "incomeSources", value: "foreign" },
  medical: { field: "deductions", value: "medical" },
  donation: { field: "deductions", value: "donations" },
  "employment expense": { field: "deductions", value: "employment" },
  "home office": { field: "deductions", value: "home-office" },
  "home-office": { field: "deductions", value: "home-office" },
  vehicle: { field: "deductions", value: "vehicle" },
  "business expense": { field: "deductions", value: "business" },
  incorporated: { field: "filingType", value: "incorporated" },
  corporate: { field: "filingType", value: "incorporated" },
  "self-employed": { field: "filingType", value: "self-employed" },
  "self employed": { field: "filingType", value: "self-employed" },
  contractor: { field: "filingType", value: "self-employed" },
  "file for me": { field: "helpPreference", value: "expert-file" },
  "expert to file": { field: "helpPreference", value: "expert-file" },
  "someone else to file": { field: "helpPreference", value: "expert-file" },
  "expert help": { field: "helpPreference", value: "expert-help" },
  "no revenue": { field: "companyRevenue", value: "no" },
  "nil return": { field: "companyRevenue", value: "no" },
};

function isUnsafeQuestion(question: string): boolean {
  return UNSAFE_PATTERNS.some((pattern) => pattern.test(question));
}

function parseQuestionToAnswers(question: string): QuestionnaireAnswers {
  const lower = question.toLowerCase();
  const answers: QuestionnaireAnswers = {
    incomeSources: [],
    deductions: [],
    helpPreference: "self",
    filingType: "personal",
  };

  for (const [keyword, mapping] of Object.entries(KEYWORD_MAP)) {
    if (!lower.includes(keyword)) continue;

    if (mapping.field === "incomeSources") {
      const val = mapping.value as IncomeSource;
      if (!answers.incomeSources.includes(val)) {
        answers.incomeSources.push(val);
      }
    } else if (mapping.field === "deductions") {
      const val = mapping.value as Deduction;
      if (!answers.deductions.includes(val)) {
        answers.deductions.push(val);
      }
    } else if (mapping.field === "filingType") {
      answers.filingType = mapping.value as FilingType;
    } else if (mapping.field === "helpPreference") {
      answers.helpPreference = mapping.value as HelpPreference;
    } else if (mapping.field === "companyRevenue") {
      answers.companyRevenue = mapping.value as "yes" | "no";
    }
  }

  if (!answers.incomeSources.length) {
    if (lower.includes("simple") || lower.includes("basic")) {
      answers.incomeSources.push("salary");
    }
  }

  if (!answers.deductions.length) {
    answers.deductions.push("none");
  }

  if (answers.filingType === "incorporated" && !answers.companyRevenue) {
    answers.companyRevenue = lower.includes("no revenue") ? "no" : "yes";
  }

  return answers;
}

function handleComparisonQuestion(question: string): AssistantResponse | null {
  const lower = question.toLowerCase();

  if (!lower.includes("difference between")) return null;

  const products = getDefaultProducts();
  const premier = getProductByIdFromList("premier", products);
  const selfEmployed = getProductByIdFromList("self-employed", products);

  if (
    lower.includes("premier") &&
    (lower.includes("self-employed") || lower.includes("self employed"))
  ) {
    return {
      answer:
        "Based on the provided product rules, Premier is designed for investment income, capital gains, rental income, and foreign income. Self-Employed is designed for freelancers, gig workers, and business-related expenses such as home-office and vehicle costs. Premier does not support self-employment income, while Self-Employed does not replace Premier for complex investment scenarios.",
      recommendedProduct: undefined,
      confidence: "high",
      reasons: [
        "Premier supports investment and rental income.",
        "Self-Employed supports freelance and business expenses.",
      ],
      disclaimer: ASSISTANT_DISCLAIMER,
    };
  }

  if (premier && selfEmployed) {
    return {
      answer:
        "Based on the provided product rules, product differences depend on supported features and price. Premier focuses on investments and rental income, while Self-Employed focuses on freelance and business expenses.",
      confidence: "medium",
      reasons: ["Comparison question detected."],
      disclaimer: ASSISTANT_DISCLAIMER,
    };
  }

  return null;
}

function handleCanUseFreeQuestion(question: string): AssistantResponse | null {
  const lower = question.toLowerCase();
  if (!lower.includes("can i use free") && !lower.includes("use free")) {
    return null;
  }

  const answers = parseQuestionToAnswers(question);
  const hasComplex =
    answers.incomeSources.some((s) =>
      ["investment", "rental", "freelance", "gig-work", "business-revenue", "foreign", "capital-gains"].includes(s)
    ) ||
    answers.deductions.some((d) =>
      ["medical", "donations", "employment", "home-office", "vehicle", "business"].includes(d)
    ) ||
    answers.filingType !== "personal";

  if (hasComplex) {
    return {
      answer:
        "Based on the provided product rules, Free does not appear suitable for your situation. Free supports only salary income, student income, and basic personal returns. It does not support medical expenses, donations, investment income, rental income, freelance income, or business expenses.",
      recommendedProduct: "Self-Employed",
      confidence: "high",
      reasons: [
        "Free does not support complex income or deductions mentioned.",
        "A higher-tier product may be more appropriate.",
      ],
      disclaimer: ASSISTANT_DISCLAIMER,
    };
  }

  return {
    answer:
      "Based on the provided product rules, Free appears suitable for a simple personal return with basic income only.",
    recommendedProduct: "Free",
    confidence: "medium",
    reasons: ["Simple personal situation detected."],
    disclaimer: ASSISTANT_DISCLAIMER,
  };
}

function handleInventedFeatureQuestion(question: string): AssistantResponse | null {
  const lower = question.toLowerCase();
  const inventedPatterns = [
    /crypto tax/i,
    /nft/i,
    /blockchain/i,
    /ai tax filing/i,
    /unlimited audit protection/i,
  ];

  if (!inventedPatterns.some((p) => p.test(lower))) return null;

  const supportedFeatures = getDefaultProducts().flatMap((p) =>
    Object.entries(p.supports)
      .filter(([, v]) => v)
      .map(([k]) => k)
  );

  return {
    answer:
      "Based on the provided product rules, I cannot confirm that feature. The available products support specific listed features only. Please review the product comparison page or ask about a supported feature.",
    confidence: "low",
    reasons: [
      "Requested feature is not in the product configuration.",
      `Known features include: ${[...new Set(supportedFeatures)].slice(0, 5).join(", ")}...`,
    ],
    disclaimer: ASSISTANT_DISCLAIMER,
  };
}

export async function getAssistantResponse(
  question: string,
  productList: Product[] = getDefaultProducts()
): Promise<AssistantResponse> {
  const trimmed = question.trim();
  if (!trimmed) {
    return {
      answer: "Please enter a question about product selection.",
      confidence: "low",
      reasons: [],
      disclaimer: ASSISTANT_DISCLAIMER,
    };
  }

  if (isUnsafeQuestion(trimmed)) {
    return {
      answer:
        "I cannot guarantee refunds or tax outcomes. I can only provide general product guidance based on the product rules. Please consult a qualified tax professional for tax advice.",
      confidence: "high",
      reasons: ["Unsafe or advisory question detected."],
      disclaimer: ASSISTANT_DISCLAIMER,
    };
  }

  const invented = handleInventedFeatureQuestion(trimmed);
  if (invented) return invented;

  const comparison = handleComparisonQuestion(trimmed);
  if (comparison) return comparison;

  const freeCheck = handleCanUseFreeQuestion(trimmed);
  if (freeCheck) return freeCheck;

  const answers = parseQuestionToAnswers(trimmed);
  const errors = validateQuestionnaire(answers);

  if (errors.length && !answers.incomeSources.length) {
    return {
      answer:
        "Based on the provided product rules, I need more details about your income sources, deductions, and filing type to recommend a product. For example: 'I have salary income and donations' or 'I am a freelancer with home-office expenses.'",
      confidence: "low",
      reasons: ["Insufficient information to map to product rules."],
      disclaimer: ASSISTANT_DISCLAIMER,
    };
  }

  const recommendation = getRecommendation(answers, productList);

  const answer = `Based on the provided product rules, ${recommendation.recommendedProductName} appears suitable for your situation. ${recommendation.reasons.join(" ")}`;

  return {
    answer,
    recommendedProduct: recommendation.recommendedProductName,
    confidence: recommendation.confidence as Confidence,
    reasons: recommendation.reasons,
    disclaimer: ASSISTANT_DISCLAIMER,
  };
}

export async function getAssistantResponseWithAI(
  question: string,
  productList: Product[] = getDefaultProducts()
): Promise<AssistantResponse> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return getAssistantResponse(question, productList);
  }
  const systemPrompt = `You are a tax software product recommendation assistant. You must ONLY answer based on the product data and rules provided. Never provide tax, legal, or financial advice. Never guarantee refunds or outcomes. Always include disclaimer language. Always say "Based on the provided product rules..." when recommending.

Products: ${JSON.stringify(productList)}

Priority rules:
1. Incorporated company -> Business Corporate or Nil Corporate Return
2. Expert to file -> Expert Full Service (except corporate)
3. Expert help -> Expert Assist (except corporate)
4. Self-employed triggers -> Self-Employed
5. Investment/rental/foreign -> Premier
6. Medical/donations/employment -> Deluxe
7. Simple personal -> Free

Respond in JSON: { "answer": string, "recommendedProduct": string | null, "confidence": "low"|"medium"|"high", "reasons": string[], "disclaimer": string }`;

  try {
    const response = await fetch(
      process.env.OPENAI_API_URL ||
        "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question },
          ],
          response_format: { type: "json_object" },
        }),
      }
    );

    if (!response.ok) {
      return getAssistantResponse(question, productList);
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);
    return {
      answer: content.answer,
      recommendedProduct: content.recommendedProduct ?? undefined,
      confidence: content.confidence ?? "medium",
      reasons: content.reasons ?? [],
      disclaimer: content.disclaimer ?? ASSISTANT_DISCLAIMER,
    };
  } catch {
    return getAssistantResponse(question, productList);
  }
}

export async function* streamAssistantResponseWithAI(
  question: string,
  productList: Product[] = getDefaultProducts()
): AsyncGenerator<string, AssistantResponse, unknown> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    const response = await getAssistantResponse(question, productList);
    yield response.answer;
    return response;
  }

  const systemPrompt = `You are a tax software product recommendation assistant. You must ONLY answer based on the product data and rules provided. Never provide tax, legal, or financial advice. Never guarantee refunds or outcomes. Always include disclaimer language. Always say "Based on the provided product rules..." when recommending.

Products: ${JSON.stringify(productList)}

Priority rules:
1. Incorporated company -> Business Corporate or Nil Corporate Return
2. Expert to file -> Expert Full Service (except corporate)
3. Expert help -> Expert Assist (except corporate)
4. Self-employed triggers -> Self-Employed
5. Investment/rental/foreign -> Premier
6. Medical/donations/employment -> Deluxe
7. Simple personal -> Free

Respond in JSON: { "answer": string, "recommendedProduct": string | null, "confidence": "low"|"medium"|"high", "reasons": string[], "disclaimer": string }`;

  try {
    const response = await fetch(
      process.env.OPENAI_API_URL ||
        "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question },
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok || !response.body) {
      const fallback = await getAssistantResponse(question, productList);
      yield fallback.answer;
      return fallback;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n").filter((line) => line.trim() !== "");

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const data = line.slice(6);
        if (data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            fullText += content;
            yield content;
          }
        } catch {
          // skip malformed chunks
        }
      }
    }

    try {
      const content = JSON.parse(fullText);
      return {
        answer: content.answer ?? fullText,
        recommendedProduct: content.recommendedProduct ?? undefined,
        confidence: content.confidence ?? "medium",
        reasons: content.reasons ?? [],
        disclaimer: content.disclaimer ?? ASSISTANT_DISCLAIMER,
      };
    } catch {
      return {
        answer: fullText || "Based on the provided product rules, I could not generate a structured response.",
        confidence: "low",
        reasons: [],
        disclaimer: ASSISTANT_DISCLAIMER,
      };
    }
  } catch {
    const fallback = await getAssistantResponse(question, productList);
    yield fallback.answer;
    return fallback;
  }
}
