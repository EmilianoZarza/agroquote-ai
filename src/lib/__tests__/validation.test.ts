import { describe, expect, it } from "vitest";
import {
  formatQuotesForPrompt,
  validateCompareRequest,
} from "@/lib/validation";
import type { QuoteInput } from "@/types/agroquote";

const validQuotes: QuoteInput[] = [
  { id: "A", supplierName: "Agronomía Sur", rawText: "Glifosato $5/L contado" },
  { id: "B", supplierName: "AgroNorte", rawText: "Glifosato $5.2/L 30 días" },
];

describe("validateCompareRequest", () => {
  it("accepts a valid request with 2+ quotes and valid rates", () => {
    const result = validateCompareRequest({
      quotes: validQuotes,
      exchangeRate: 1200,
      monthlyInterestRate: 2.5,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.quotes).toHaveLength(2);
      expect(result.exchangeRate).toBe(1200);
      expect(result.monthlyInterestRate).toBe(2.5);
    }
  });

  it("allows monthlyInterestRate of 0", () => {
    const result = validateCompareRequest({
      quotes: validQuotes,
      exchangeRate: 1000,
      monthlyInterestRate: 0,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.monthlyInterestRate).toBe(0);
    }
  });

  it("rejects fewer than 2 non-empty quotes", () => {
    const result = validateCompareRequest({
      quotes: [
        validQuotes[0],
        { id: "B", supplierName: "Vacío", rawText: "   " },
      ],
      exchangeRate: 1200,
      monthlyInterestRate: 2,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("al menos 2 cotizaciones");
    }
  });

  it("rejects missing quotes array", () => {
    const result = validateCompareRequest({
      exchangeRate: 1200,
      monthlyInterestRate: 2,
    });

    expect(result.ok).toBe(false);
  });

  it("filters out blank quotes when 2 valid quotes remain", () => {
    const result = validateCompareRequest({
      quotes: [
        validQuotes[0],
        { id: "B", supplierName: "", rawText: "\n\t  " },
        validQuotes[1],
      ],
      exchangeRate: 1150,
      monthlyInterestRate: 1.8,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.quotes.map((q) => q.id)).toEqual(["A", "B"]);
    }
  });

  it("rejects zero, negative, or non-numeric exchangeRate", () => {
    for (const rate of [0, -500, Number.NaN, Infinity]) {
      const result = validateCompareRequest({
        quotes: validQuotes,
        exchangeRate: rate,
        monthlyInterestRate: 2,
      });
      expect(result.ok).toBe(false);
    }
  });

  it("rejects negative or non-numeric monthlyInterestRate", () => {
    for (const rate of [-0.1, Number.NaN, Infinity]) {
      const result = validateCompareRequest({
        quotes: validQuotes,
        exchangeRate: 1200,
        monthlyInterestRate: rate,
      });
      expect(result.ok).toBe(false);
    }
  });
});

describe("formatQuotesForPrompt", () => {
  it("formats quotes with supplier headers and trims raw text", () => {
    const output = formatQuotesForPrompt([
      { id: "A", supplierName: "  Agronomía Sur  ", rawText: "  Bidón 20L USD 100  " },
      { id: "B", supplierName: "   ", rawText: "Bolsa 20kg ARS 50000" },
    ]);

    expect(output).toContain("=== PROVEEDOR A: Agronomía Sur ===");
    expect(output).toContain("Bidón 20L USD 100");
    expect(output).toContain("=== PROVEEDOR B: Proveedor B ===");
    expect(output).toContain("Bolsa 20kg ARS 50000");
  });
});
