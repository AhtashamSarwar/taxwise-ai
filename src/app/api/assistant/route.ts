import { NextResponse } from "next/server";
import {
  getAssistantResponseWithAI,
  streamAssistantResponseWithAI,
} from "@/lib/assistant";
import { getDefaultProducts, validateProducts } from "@/lib/product-store";
import type { Product } from "@/types";

type AssistantBody = {
  question: string;
  products?: Product[];
  stream?: boolean;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AssistantBody;
    const question = body?.question;

    if (!question?.trim()) {
      return NextResponse.json(
        { error: "Question is required." },
        { status: 400 }
      );
    }

    let productList = getDefaultProducts();
    if (body.products) {
      const validation = validateProducts(body.products);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.errors.join(" ") }, { status: 400 });
      }
      productList = validation.products!;
    }

    if (body.stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const generator = streamAssistantResponseWithAI(question, productList);
          let result = await generator.next();

          while (!result.done) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: "chunk", content: result.value })}\n\n`)
            );
            result = await generator.next();
          }

          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "done", ...result.value })}\n\n`)
          );
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    const response = await getAssistantResponseWithAI(question, productList);
    return NextResponse.json({
      ...response,
      mode: process.env.OPENAI_API_KEY ? "openai" : "simulated",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process assistant request." },
      { status: 500 }
    );
  }
}
