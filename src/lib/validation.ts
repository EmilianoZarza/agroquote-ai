import type { CompareRequest, QuoteInput } from "@/types/agroquote";

export type CompareValidationResult =
  | {
      ok: true;
      quotes: QuoteInput[];
      exchangeRate: number;
      monthlyInterestRate: number;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Valida y normaliza la solicitud de comparación de cotizaciones agro.
 */
export function validateCompareRequest(
  body: Partial<CompareRequest>
): CompareValidationResult {
  const quotes = (body.quotes ?? []).filter(
    (q) => q && typeof q.rawText === "string" && q.rawText.trim().length > 0
  );

  if (quotes.length < 2) {
    return {
      ok: false,
      error:
        "Ingresá al menos 2 cotizaciones con contenido para realizar la comparativa.",
    };
  }

  const exchangeRate = Number(body.exchangeRate);
  const monthlyInterestRate = Number(body.monthlyInterestRate);

  if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    return {
      ok: false,
      error: "El tipo de cambio debe ser un número mayor a 0.",
    };
  }

  if (!Number.isFinite(monthlyInterestRate) || monthlyInterestRate < 0) {
    return {
      ok: false,
      error: "La tasa mensual de referencia debe ser mayor o igual a 0.",
    };
  }

  return {
    ok: true,
    quotes,
    exchangeRate,
    monthlyInterestRate,
  };
}

/**
 * Formatea las cotizaciones de proveedores en bloques legibles para el modelo.
 */
export function formatQuotesForPrompt(quotes: QuoteInput[]): string {
  return quotes
    .map(
      (q) =>
        `=== PROVEEDOR ${q.id}: ${
          q.supplierName.trim() || `Proveedor ${q.id}`
        } ===\n${q.rawText.trim()}`
    )
    .join("\n\n");
}
