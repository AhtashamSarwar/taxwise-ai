import { describe, expect, it } from "vitest";
import { getRecommendation } from "@/lib/recommendation-engine";
import type { QuestionnaireAnswers } from "@/types";

const base: QuestionnaireAnswers = {
  incomeSources: [],
  deductions: ["none"],
  helpPreference: "self",
  filingType: "personal",
};

describe("recommendation engine", () => {
  it("recommends Free for salary only", () => {
    const result = getRecommendation({
      ...base,
      incomeSources: ["salary"],
    });
    expect(result.recommendedProductId).toBe("free");
  });

  it("recommends Deluxe for salary + donations", () => {
    const result = getRecommendation({
      ...base,
      incomeSources: ["salary"],
      deductions: ["donations"],
    });
    expect(result.recommendedProductId).toBe("deluxe");
  });

  it("recommends Premier for investment income", () => {
    const result = getRecommendation({
      ...base,
      incomeSources: ["investment"],
    });
    expect(result.recommendedProductId).toBe("premier");
  });

  it("recommends Self-Employed for freelance income", () => {
    const result = getRecommendation({
      ...base,
      incomeSources: ["freelance"],
      deductions: [],
    });
    expect(result.recommendedProductId).toBe("self-employed");
  });

  it("recommends Expert Assist for expert help", () => {
    const result = getRecommendation({
      ...base,
      incomeSources: ["salary"],
      helpPreference: "expert-help",
    });
    expect(result.recommendedProductId).toBe("expert-assist");
  });

  it("recommends Expert Full Service", () => {
    const result = getRecommendation({
      ...base,
      incomeSources: ["salary"],
      helpPreference: "expert-file",
    });
    expect(result.recommendedProductId).toBe("expert-full-service");
  });

  it("recommends Business Corporate for incorporated with revenue", () => {
    const result = getRecommendation({
      ...base,
      filingType: "incorporated",
      companyRevenue: "yes",
      incomeSources: ["business-revenue"],
    });
    expect(result.recommendedProductId).toBe("business-corporate");
  });

  it("recommends Nil Corporate Return for no revenue", () => {
    const result = getRecommendation({
      ...base,
      filingType: "incorporated",
      companyRevenue: "no",
      incomeSources: ["business-revenue"],
    });
    expect(result.recommendedProductId).toBe("nil-corporate-return");
  });
});
