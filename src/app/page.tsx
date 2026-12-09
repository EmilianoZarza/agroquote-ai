'use client';

import {
  AlertCircle,
  Calculator,
  DollarSign,
  Loader2,
  Percent,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { QuoteInputCard } from '@/components/QuoteInputCard';
import { ResultsDashboard } from '@/components/ResultsDashboard';
import { SAMPLE_CAMPAIGN_CONFIG, SAMPLE_QUOTES } from '@/lib/sample-data';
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

  const handleReset = () => {
    setQuotes(EMPTY_QUOTES);
    setError(null);
    setResult(null);
  };

  const handleQuoteChange = (updated: QuoteInput) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );
  };

  const handleCompare = async () => {
    setError(null);
    const activeQuotes = quotes.filter((q) => q.rawText.trim().length > 0);
    if (activeQuotes.length < 2) {
      setError(
        'Ingresá al menos 2 cotizaciones de proveedores para poder compararlas.'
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
    <div className="min-h-screen bg-slate-50">
      {/* Top Executive Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                  AgroQuote AI
                </h1>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Compras Agro
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Comparador Inteligente de Licitaciones, Tasas Implícitas y
                Principios Activos
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Cargar Caso de Prueba (Campaña Soja/Maíz)
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpiar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Configuración Rápida Financiera */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <Calculator className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Parámetros Financieros de Normalización
                </h2>
                <p className="text-xs text-slate-500">
                  Se usan para convertir precios en pesos y calcular el costo
                  financiero real de pagos a cosecha / canje.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <DollarSign className="h-4 w-4 text-emerald-700" />
                <label
                  htmlFor="exchangeRate"
                  className="text-xs font-semibold text-slate-600"
                >
                  Tipo de Cambio (ARS/USD):
                </label>
                <input
                  id="exchangeRate"
                  type="number"
                  min="1"
                  step="1"
                  value={exchangeRate}
                  onChange={(e) => setExchangeRate(e.target.value)}
                  className="w-24 rounded-md border border-slate-200 bg-white px-2 py-1 text-right font-mono text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <Percent className="h-4 w-4 text-amber-600" />
                <label
                  htmlFor="monthlyRate"
                  className="text-xs font-semibold text-slate-600"
                >
                  Tasa Mensual Ref. (%):
                </label>
                <input
                  id="monthlyRate"
                  type="number"
                  min="0"
                  step="0.1"
                  value={monthlyInterestRate}
                  onChange={(e) => setMonthlyInterestRate(e.target.value)}
                  className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 text-right font-mono text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3 Cajas de Entrada de Proveedores */}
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

        {/* Botón de Análisis Principal */}
        <div className="flex flex-col items-center justify-center gap-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={handleCompare}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-700 px-8 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Auditando unidades, tasas implícitas y principios activos...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Comparar y Normalizar Cotizaciones con IA
              </>
            )}
          </button>

          {error && (
            <div className="flex w-full max-w-2xl items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Panel de Resultados */}
        {result && <ResultsDashboard result={result} />}
      </main>
    </div>
  );
}
