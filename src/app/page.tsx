'use client';

import {
  AlertCircle,
  Calculator,
  DollarSign,
  Eye,
  Loader2,
  Percent,
  RefreshCw,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { QuoteInputCard } from '@/components/QuoteInputCard';
import { ResultsDashboard } from '@/components/ResultsDashboard';
import { SAMPLE_CAMPAIGN_CONFIG, SAMPLE_QUOTES } from '@/lib/sample-data';
import { SAMPLE_COMPARISON_RESULT } from '@/lib/sample-result';
import { hasQuoteContent } from '@/lib/validation';
import type { CompareResult, QuoteInput } from '@/types/agroquote';

const EMPTY_QUOTES: QuoteInput[] = [
  { id: 'A', supplierName: '', rawText: '' },
  { id: 'B', supplierName: '', rawText: '' },
  { id: 'C', supplierName: '', rawText: '' },
];

export default function Home() {
  const [quotes, setQuotes] = useState<QuoteInput[]>(EMPTY_QUOTES);
  const [exchangeRate, setExchangeRate] = useState<string>('1180');
  const [monthlyInterestRate, setMonthlyInterestRate] = useState<string>('3.5');
  const [fxLoading, setFxLoading] = useState(false);
  const [fxNote, setFxNote] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompareResult | null>(null);

  const handleLoadSample = () => {
    setQuotes(SAMPLE_QUOTES);
    setExchangeRate(String(SAMPLE_CAMPAIGN_CONFIG.exchangeRate));
    setMonthlyInterestRate(String(SAMPLE_CAMPAIGN_CONFIG.monthlyInterestRate));
    setError(null);
    setResult(null);
  };

  const handleShowInstantDemo = () => {
    setQuotes(SAMPLE_QUOTES);
    setExchangeRate(String(SAMPLE_CAMPAIGN_CONFIG.exchangeRate));
    setMonthlyInterestRate(String(SAMPLE_CAMPAIGN_CONFIG.monthlyInterestRate));
    setError(null);
    setResult(SAMPLE_COMPARISON_RESULT);
  };

  const handleReset = () => {
    setQuotes(EMPTY_QUOTES);
    setError(null);
    setResult(null);
    setFxNote(null);
  };

  const handleFetchLiveFx = async (kind: 'oficial' | 'mep') => {
    setFxLoading(true);
    setFxNote(null);
    try {
      const res = await fetch('/api/fx');
      if (!res.ok) throw new Error('No se pudo consultar el dólar.');
      const data = (await res.json()) as {
        oficial: number;
        mep: number;
        source: string;
      };
      setExchangeRate(String(kind === 'oficial' ? data.oficial : data.mep));
      setFxNote(
        `${kind === 'oficial' ? 'Oficial' : 'MEP'} actualizado (${data.source})`
      );
    } catch {
      setFxNote('Sin conexión a DolarApi — usá valor manual.');
    } finally {
      setFxLoading(false);
    }
  };

  const handleQuoteChange = (updated: QuoteInput) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );
  };

  const handleCompare = async () => {
    setError(null);
    const activeQuotes = quotes.filter((q) => hasQuoteContent(q));
    if (activeQuotes.length < 2) {
      setError(
        'Ingresá al menos 2 cotizaciones (texto pegado o foto) para poder compararlas.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quotes: activeQuotes,
          exchangeRate: Number(exchangeRate),
          monthlyInterestRate: Number(monthlyInterestRate),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo completar el análisis.');
      }

      setResult(data as CompareResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error inesperado al conectar con el servidor.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F1] text-[#111814]">
      <header className="sticky top-0 z-20 border-b border-[#E2E5DF] bg-[#F7F6F1]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14532D] text-white">
              <Sprout className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-[#111814]">
                  AgroQuote AI
                </h1>
                <span className="rounded-full bg-[#16A34A]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                  NVIDIA Super VL
                </span>
              </div>
              <p className="text-xs text-[#4B5563]">
                Comparador real de compras agro en USD efectivo puesto en campo
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleShowInstantDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532D]/25 bg-white px-3 py-2 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#14532D]/5 disabled:opacity-50"
            >
              <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
              Ver ejemplo resuelto
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5DF] bg-white px-3 py-2 text-xs font-semibold text-[#111814] transition-colors hover:border-[#14532D] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#16A34A]" strokeWidth={1.75} />
              Cargar 3 cotizaciones
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E5DF] bg-white px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:text-[#DC2626] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              Limpiar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Financial Parameters */}
        <section className="rounded-xl border border-[#E2E5DF] bg-white p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-2.5 sm:items-center">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#14532D]/10 text-[#14532D]">
                <Calculator className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#111814]">
                  Parámetros financieros de normalización
                </h2>
                <p className="text-xs text-[#4B5563]">
                  Convierte ARS a USD y calcula el costo real de pagos a cosecha / canje.
                </p>
                {fxNote && (
                  <p className="mt-0.5 text-[11px] font-medium text-[#0F766E]">
                    {fxNote}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-[#E2E5DF] bg-[#F7F6F1]/70 px-3 py-2">
                <DollarSign className="h-4 w-4 shrink-0 text-[#14532D]" strokeWidth={1.75} />
                <label
                  htmlFor="exchangeRate"
                  className="whitespace-nowrap text-xs font-semibold text-[#4B5563]"
                >
                  ARS / USD:
                </label>
                <input
                  id="exchangeRate"
                  type="number"
                  min="1"
                  step="1"
                  value={exchangeRate}
                  onChange={(e) => setExchangeRate(e.target.value)}
                  className="w-20 rounded-md border border-[#E2E5DF] bg-white px-2 py-1 text-right font-mono text-sm font-bold tabular-nums text-[#111814] focus:border-[#14532D] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={fxLoading}
                  onClick={() => void handleFetchLiveFx('oficial')}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-[#E2E5DF] bg-white px-2 py-1 text-[11px] font-semibold text-[#14532D] hover:border-[#14532D] disabled:opacity-60"
                  title="Traer Dólar Oficial de DolarApi"
                >
                  <RefreshCw className={`h-3 w-3 ${fxLoading ? 'animate-spin' : ''}`} />
                  Oficial
                </button>
                <button
                  type="button"
                  disabled={fxLoading}
                  onClick={() => void handleFetchLiveFx('mep')}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-[#E2E5DF] bg-white px-2 py-1 text-[11px] font-semibold text-[#0F766E] hover:border-[#0F766E] disabled:opacity-60"
                  title="Traer Dólar MEP de DolarApi"
                >
                  <RefreshCw className={`h-3 w-3 ${fxLoading ? 'animate-spin' : ''}`} />
                  MEP
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-[#E2E5DF] bg-[#F7F6F1]/70 px-3 py-2">
                <Percent className="h-4 w-4 shrink-0 text-[#D97706]" strokeWidth={1.75} />
                <label
                  htmlFor="monthlyRate"
                  className="whitespace-nowrap text-xs font-semibold text-[#4B5563]"
                >
                  Tasa mensual (%):
                </label>
                <input
                  id="monthlyRate"
                  type="number"
                  min="0"
                  step="0.1"
                  value={monthlyInterestRate}
                  onChange={(e) => setMonthlyInterestRate(e.target.value)}
                  className="w-16 rounded-md border border-[#E2E5DF] bg-white px-2 py-1 text-right font-mono text-sm font-bold tabular-nums text-[#111814] focus:border-[#14532D] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3 Quote Cards */}
        <section className="grid gap-5 lg:grid-cols-3">
          {quotes.map((quote) => (
            <QuoteInputCard
              key={quote.id}
              quote={quote}
              onChange={handleQuoteChange}
              disabled={isLoading}
            />
          ))}
        </section>

        {/* Compare CTA */}
        <div className="flex flex-col items-center justify-center gap-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={handleCompare}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#14532D] px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#0f3f22] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Normalizando con NVIDIA Nemotron Super VL...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                Comparar y normalizar cotizaciones
              </>
            )}
          </button>

          {error && (
            <div className="flex w-full max-w-2xl items-center gap-2.5 rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 px-4 py-3 text-xs font-medium text-[#DC2626]">
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}
        </div>

        {result && <ResultsDashboard result={result} />}
      </main>
    </div>
  );
}
