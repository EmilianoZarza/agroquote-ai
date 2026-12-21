import { z } from 'zod';
import type { CompareResult } from '@/types/agroquote';

const supplierIdSchema = z.enum(['A', 'B', 'C']);

const normalizedItemQuoteSchema = z.object({
  supplierId: supplierIdSchema,
  supplierName: z.string().min(1),
  originalPresentation: z.string().default(''),
  originalCurrency: z.string().default('USD'),
  listPriceUsdPerUnit: z.number().finite(),
  implicitFinancingCostUsd: z.number().finite().default(0),
  hiddenCostsUsd: z.number().finite().default(0),
  effectiveRealPriceUsdPerUnit: z.number().finite(),
  paymentTerms: z.string().default('No especificado'),
  notes: z.string().default(''),
  rank: z.number().int().min(1).max(3),
});

const normalizedProductSchema = z.object({
  productName: z.string().min(1),
  activeIngredient: z.string().default(''),
  standardUnit: z.string().min(1),
  estimatedQuantity: z.string().default(''),
  bestSupplierId: supplierIdSchema,
  bestSupplierName: z.string().min(1),
  savingsVsWorstPercent: z.number().finite().default(0),
  supplierQuotes: z.array(normalizedItemQuoteSchema).min(1),
});

const hiddenCostAlertSchema = z.object({
  supplierId: supplierIdSchema,
  supplierName: z.string().min(1),
  category: z.string().min(1),
  description: z.string().min(1),
  estimatedImpactUsd: z.number().finite().default(0),
});

export const compareResultSchema = z.object({
  executiveSummary: z.object({
    optimalStrategyTitle: z.string().min(1),
    strategyType: z.enum(['single_supplier', 'split_purchase']),
    recommendedSupplierSummary: z.string().min(1),
    explanation: z.string().min(1),
    totalEstimatedCostUsd: z.number().finite(),
    totalSavingsUsd: z.number().finite(),
    savingsPercentage: z.number().finite(),
  }),
  normalizedItems: z.array(normalizedProductSchema).min(1),
  hiddenCostsDetected: z.array(hiddenCostAlertSchema).default([]),
  activeIngredientEquivalences: z.array(z.string()).default([]),
  negotiationMessages: z.object({
    winnerSupplierName: z.string().default(''),
    winnerWhatsappOrder: z.string().default(''),
    runnerUpSupplierName: z.string().default(''),
    runnerUpCounterOffer: z.string().default(''),
    splitPurchaseSummary: z.string().default(''),
  }),
});

export function escapeCsvCell(value: string | number): string {
  const text = String(value ?? '');
  if (/[;"\n\r,]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Generates an Excel-compatible UTF-8 BOM CSV (';' delimiter for es-AR locale).
 */
export function buildComparisonCsv(result: CompareResult): string {
  const headers = [
    'Producto',
    'Principio Activo',
    'Unidad Estándar',
    'Ranking',
    'Proveedor ID',
    'Proveedor',
    'Presentación Original',
    'Moneda',
    'Precio Lista (USD)',
    'Costo Financiero (USD)',
    'Costos Ocultos (USD)',
    'Precio Efectivo Real (USD)',
    'Condición de Pago',
  ];

  const rows = result.normalizedItems.flatMap((item) =>
    [...item.supplierQuotes]
      .sort((a, b) => a.rank - b.rank)
      .map((sq) => [
        item.productName,
        item.activeIngredient,
        item.standardUnit,
        sq.rank,
        sq.supplierId,
        sq.supplierName,
        sq.originalPresentation,
        sq.originalCurrency,
        sq.listPriceUsdPerUnit.toFixed(2),
        sq.implicitFinancingCostUsd.toFixed(2),
        sq.hiddenCostsUsd.toFixed(2),
        sq.effectiveRealPriceUsdPerUnit.toFixed(2),
        sq.paymentTerms,
      ])
  );

  return (
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvCell(cell)).join(';'))
      .join('\r\n')
  );
}

export function downloadComparisonCsv(result: CompareResult): void {
  const content = buildComparisonCsv(result);
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.download = `agroquote_comparativa_${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
