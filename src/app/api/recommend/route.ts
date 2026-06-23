import { NextResponse } from "next/server";
import {
  getRecommendation,
  validateQuestionnaire,
} from "@/lib/recommendation-engine";
import { getDefaultProducts, validateProducts } from "@/lib/product-store";
import type { Product, QuestionnaireAnswers } from "@/types";

type RecommendBody = QuestionnaireAnswers & {
  products?: Product[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RecommendBody;
    const { products: customProducts, ...answers } = body;

    const errors = validateQuestionnaire(answers);
    if (errors.length) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    let productList = getDefaultProducts();
    if (customProducts) {
      const validation = validateProducts(customProducts);
      if (!validation.valid) {
        return NextResponse.json(
          { errors: validation.errors.map((message) => ({ field: "products", message })) },
          { status: 400 }
        );
      }
      productList = validation.products!;
    }

    const recommendation = getRecommendation(answers, productList);
    return NextResponse.json(recommendation);
  } catch {
    return NextResponse.json(
      { error: "Failed to generate recommendation." },
      { status: 500 }
    );
  }
}
