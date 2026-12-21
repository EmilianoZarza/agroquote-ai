import type { CompareRequest, QuoteInput } from '@/types/agroquote';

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

export function hasQuoteContent(q: Partial<QuoteInput> | null | undefined): boolean {
  if (!q) return false;
  const hasText = typeof q.rawText === 'string' && q.rawText.trim().length > 0;
  const hasImage =
    typeof q.imageDataUrl === 'string' &&
    q.imageDataUrl.trim().startsWith('data:image/');
  return hasText || hasImage;
}

/**
 * Valida y normaliza la solicitud de comparación de cotizaciones agro (texto o foto).
 */
export function validateCompareRequest(
  body: Partial<CompareRequest>
): CompareValidationResult {
  const quotes = (body.quotes ?? []).filter((q): q is QuoteInput =>
    hasQuoteContent(q)
  );

  if (quotes.length < 2) {
    return {
      ok: false,
      error:
        'Ingresá al menos 2 cotizaciones (texto pegado o foto) para realizar la comparativa.',
    };
  }

  const exchangeRate = Number(body.exchangeRate);
  const monthlyInterestRate = Number(body.monthlyInterestRate);

  if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    return {
      ok: false,
      error: 'El tipo de cambio debe ser un número mayor a 0.',
    };
  }

  if (!Number.isFinite(monthlyInterestRate) || monthlyInterestRate < 0) {
    return {
      ok: false,
      error: 'La tasa mensual de referencia debe ser mayor o igual a 0.',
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
    .map((q) => {
      const label = q.supplierName.trim() || `Proveedor ${q.id}`;
      const textBlock = q.rawText.trim()
        ? q.rawText.trim()
        : '(Ver imagen adjunta del presupuesto de este proveedor)';
      return `=== PROVEEDOR ${q.id}: ${label} ===\n${textBlock}`;
    })
    .join('\n\n');
}
