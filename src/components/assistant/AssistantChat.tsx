"use client";

import { useState } from "react";
import type { AssistantResponse } from "@/types";
import { useProducts } from "@/context/ProductContext";
import { Button } from "@/components/ui/Button";
import { Bot, Loader2, Send, Sparkles, User } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
  meta?: AssistantResponse & { mode?: string };
};

const EXAMPLE_QUESTIONS = [
  "I have salary income and donations. Which product should I use?",
  "I am a freelancer with home-office expenses. Can I use Free?",
  "I own an incorporated company with no revenue. What should I choose?",
  "What is the difference between Premier and Self-Employed?",
  "Can you guarantee I will get a refund?",
];

export function AssistantChat() {
  const { products } = useProducts();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I can help you choose the right tax software product based on our product rules. Ask me about income types, deductions, or filing preferences.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [useStreaming, setUseStreaming] = useState(true);

  async function sendMessage(question: string) {
    if (!question.trim() || loading) return;

    const userMessage: Message = { role: "user", content: question };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const assistantIndex = messages.length + 1;
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "" },
    ]);

    try {
      if (useStreaming) {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, products, stream: true }),
        });

        if (!res.ok || !res.body) {
          throw new Error("Stream failed");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finalMeta: AssistantResponse & { mode?: string } | undefined;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = JSON.parse(line.slice(6));

            if (data.type === "chunk") {
              setMessages((prev) => {
                const updated = [...prev];
                const msg = updated[assistantIndex];
                if (msg?.role === "assistant") {
                  updated[assistantIndex] = {
                    ...msg,
                    content: msg.content + data.content,
                  };
                }
                return updated;
              });
            } else if (data.type === "done") {
              finalMeta = {
                answer: data.answer,
                recommendedProduct: data.recommendedProduct,
                confidence: data.confidence,
                reasons: data.reasons,
                disclaimer: data.disclaimer,
                mode: "openai",
              };
            }
          }
        }

        if (finalMeta) {
          setMessages((prev) => {
            const updated = [...prev];
            updated[assistantIndex] = {
              role: "assistant",
              content: finalMeta!.answer,
              meta: finalMeta,
            };
            return updated;
          });
        }
      } else {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, products }),
        });
        const data: AssistantResponse & { mode?: string } = await res.json();
        setMessages((prev) => {
          const updated = [...prev];
          updated[assistantIndex] = {
            role: "assistant",
            content: data.answer,
            meta: data,
          };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[assistantIndex] = {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="card rounded-2xl shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/40">
                <Bot className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              </div>
              <div>
                <h2 className="font-bold">TaxWise AI Assistant</h2>
                <p className="text-sm text-muted">
                  Product guidance based on configured rules
                </p>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={useStreaming}
                onChange={(e) => setUseStreaming(e.target.checked)}
                className="rounded text-brand-600"
              />
              Stream responses
            </label>
          </div>
        </div>

        <div className="h-[28rem] space-y-4 overflow-y-auto p-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
            >
              {message.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/40">
                  <Bot className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  message.role === "user"
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                }`}
              >
                <p>{message.content || (loading && index === messages.length - 1 ? "..." : "")}</p>
                {message.meta?.recommendedProduct && (
                  <p className="mt-2 font-semibold text-brand-700 dark:text-brand-400">
                    Suggested: {message.meta.recommendedProduct}
                  </p>
                )}
                {message.meta?.mode && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                    <Sparkles className="h-3 w-3" />
                    Mode: {message.meta.mode}
                  </p>
                )}
                {message.meta?.disclaimer && (
                  <p className="mt-2 text-xs text-muted">{message.meta.disclaimer}</p>
                )}
              </div>
              {message.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700">
                  <User className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking...
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, features, or your tax situation..."
              className="input-field flex-1"
            />
            <Button type="submit" disabled={loading || !input.trim()} className="gap-2">
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-muted">Try asking:</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-muted transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-600 dark:hover:text-brand-400"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
