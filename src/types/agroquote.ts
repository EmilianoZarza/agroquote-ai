export interface QuoteInput {
  id: 'A' | 'B' | 'C';
  supplierName: string;
  rawText: string;
  imageDataUrl?: string;
  imageName?: string;
  imageMimeType?: string;
}

export interface CompareRequest {
  quotes: QuoteInput[];
  exchangeRate: number; // ARS per 1 USD
  monthlyInterestRate: number; // % monthly reference rate
}

export interface NormalizedItemQuote {
  supplierId: 'A' | 'B' | 'C';
  supplierName: string;
  originalPresentation: string;
  originalCurrency: string;
  listPriceUsdPerUnit: number;
  implicitFinancingCostUsd: number;
  hiddenCostsUsd: number;
  effectiveRealPriceUsdPerUnit: number;
  paymentTerms: string;
  notes: string;
  rank: number;
}

export interface NormalizedProductComparison {
  productName: string;
  activeIngredient: string;
  standardUnit: string; // e.g., "USD/Litro eq.", "USD/kg i.a.", "USD/Bolsa 40kg"
  estimatedQuantity: string;
  bestSupplierId: 'A' | 'B' | 'C';
  bestSupplierName: string;
  savingsVsWorstPercent: number;
  supplierQuotes: NormalizedItemQuote[];
}

export interface HiddenCostAlert {
  supplierId: 'A' | 'B' | 'C';
  supplierName: string;
  category: string;
  description: string;
  estimatedImpactUsd: number;
}

export interface NegotiationMessages {
  winnerSupplierName: string;
  winnerWhatsappOrder: string;
  runnerUpSupplierName: string;
  runnerUpCounterOffer: string;
  splitPurchaseSummary: string;
}

export interface CompareResult {
  executiveSummary: {
    optimalStrategyTitle: string;
    strategyType: 'single_supplier' | 'split_purchase';
    recommendedSupplierSummary: string;
    explanation: string;
    totalEstimatedCostUsd: number;
    totalSavingsUsd: number;
    savingsPercentage: number;
  };
  normalizedItems: NormalizedProductComparison[];
  hiddenCostsDetected: HiddenCostAlert[];
  activeIngredientEquivalences: string[];
  negotiationMessages: NegotiationMessages;
  meta?: {
    model: string;
    provider: 'nvidia-nim' | 'demo';
    analyzedAt: string;
  };
}
