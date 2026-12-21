'use client';

import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  FileSpreadsheet,
  FlaskConical,
  MessageSquare,
  Send,
  Split,
  TrendingDown,
} from 'lucide-react';
import { useState } from 'react';
import { downloadComparisonCsv } from '@/lib/quote-schema';
import type { CompareResult } from '@/types/agroquote';

interface ResultsDashboardProps {
  result: CompareResult;
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function ResultsDashboard({ result }: ResultsDashboardProps) {
  const [showNegotiation, setShowNegotiation] = useState(true);
  const [copiedField, setCopiedField] = useState<'winner' | 'runnerUp' | null>(
    null
  );

  const {
    executiveSummary,
    normalizedItems,
    hiddenCostsDetected,
    activeIngredientEquivalences,
    negotiationMessages,
    meta,
  } = result;

  const handleCopy = async (text: string, field: 'winner' | 'runnerUp') => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <section className="space-y-6">
      {/* 1. Recomendación Óptima */}
      <div className="rounded-2xl border border-[#14532D]/20 bg-[#14532D] p-6 text-white">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
                <Award className="h-3.5 w-3.5" strokeWidth={1.75} />
                Recomendación Óptima de Compra
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-50">
                <Split className="h-3.5 w-3.5 text-amber-300" strokeWidth={1.75} />
                {executiveSummary.strategyType === 'split_purchase'
                  ? 'Compra dividida por ítem'
                  : 'Proveedor único'}
              </span>
              {meta && (
                <span className="rounded-full bg-black/20 px-2.5 py-1 font-mono text-[10px] text-emerald-100">
                  {meta.provider === 'demo' ? 'Ejemplo demo' : meta.model}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">
              {executiveSummary.optimalStrategyTitle}
            </h2>
            <p className="text-sm font-medium text-[#86EFAC]">
              {executiveSummary.recommendedSupplierSummary}
            </p>
            <p className="text-sm leading-relaxed text-emerald-50/90">
              {executiveSummary.explanation}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <div className="rounded-xl bg-white/10 px-5 py-4 ring-1 ring-white/15">
              <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#86EFAC]">
                <TrendingDown className="h-4 w-4" strokeWidth={1.75} />
                Ahorro total estimado
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold tabular-nums text-white">
                  {formatUsd(executiveSummary.totalSavingsUsd)}
                </span>
                <span className="rounded-md bg-[#16A34A]/40 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-white">
                  -{executiveSummary.savingsPercentage.toFixed(1)}%
                </span>
              </div>
              <p className="mt-1 text-xs text-emerald-100">
                Inversión óptima:{' '}
                <strong className="font-mono tabular-nums text-white">
                  {formatUsd(executiveSummary.totalEstimatedCostUsd)}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <button
                type="button"
                onClick={() => downloadComparisonCsv(result)}
                className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#14532D] transition-colors hover:bg-[#F7F6F1]"
              >
                <FileSpreadsheet className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                Exportar Excel
              </button>
              <button
                type="button"
                onClick={() => setShowNegotiation((prev) => !prev)}
                className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/30 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {showNegotiation ? 'Ocultar WhatsApp' : 'Ver WhatsApp'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Comparativa por Ítem con barras visuales + tabla */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-[#111814]">
            Comparativa normalizada por unidad estándar
          </h3>
          <span className="text-xs text-[#4B5563]">
            USD efectivo real puesto en campo ·{' '}
            <span className="font-medium text-[#14532D] sm:hidden">
              Deslizá las tablas →
            </span>
            <span className="hidden sm:inline">descontando plazo y fletes</span>
          </span>
        </div>

        {normalizedItems.map((item) => {
          const sortedQuotes = [...item.supplierQuotes].sort(
            (a, b) => a.rank - b.rank
          );
          const maxPrice = Math.max(
            ...sortedQuotes.map((q) => Math.max(0.01, q.effectiveRealPriceUsdPerUnit))
          );

          return (
            <div
              key={item.productName}
              className="overflow-hidden rounded-xl border border-[#E2E5DF] bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5DF] bg-[#F7F6F1]/70 px-5 py-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-[#111814]">
                      {item.productName}
                    </h4>
                    {item.activeIngredient && (
                      <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-[#4B5563] border border-[#E2E5DF]">
                        {item.activeIngredient}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#4B5563]">
                    Unidad: <strong className="text-[#111814]">{item.standardUnit}</strong> ·
                    Volumen: <strong className="text-[#111814]">{item.estimatedQuantity}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#15803D]/10 px-3 py-1 text-xs font-bold text-[#15803D]">
                    Óptimo: [{item.bestSupplierId}] {item.bestSupplierName}
                  </span>
                  {item.savingsVsWorstPercent > 0 && (
                    <span className="rounded-full bg-[#0F766E]/10 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#0F766E]">
                      -{item.savingsVsWorstPercent.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>

              {/* Visual Bar Chart */}
              <div className="grid gap-2.5 border-b border-[#E2E5DF] px-5 py-4 sm:grid-cols-3">
                {sortedQuotes.map((sq) => {
                  const pct = Math.max(
                    12,
                    Math.round((sq.effectiveRealPriceUsdPerUnit / maxPrice) * 100)
                  );
                  const isWinner = sq.rank === 1;
                  return (
                    <div
                      key={`bar-${item.productName}-${sq.supplierId}`}
                      className="rounded-lg border border-[#E2E5DF] bg-[#F7F6F1]/50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-[#111814]">
                          [{sq.supplierId}] {sq.supplierName}
                        </span>
                        <span className="shrink-0 font-mono font-bold tabular-nums text-[#111814]">
                          {formatUsd(sq.effectiveRealPriceUsdPerUnit)}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E5DF]">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isWinner
                              ? 'bg-[#16A34A]'
                              : sq.rank === 2
                                ? 'bg-[#D97706]'
                                : 'bg-[#DC2626]/80'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E5DF] text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                      <th className="px-4 py-3">Ranking</th>
                      <th className="px-4 py-3">Proveedor</th>
                      <th className="px-4 py-3">Presentación / Moneda</th>
                      <th className="px-4 py-3 text-right">Lista</th>
                      <th className="px-4 py-3 text-right">Financiero</th>
                      <th className="px-4 py-3 text-right">Flete / Ocultos</th>
                      <th className="px-4 py-3 text-right">Efectivo Real</th>
                      <th className="px-4 py-3">Condición</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E5DF]">
                    {sortedQuotes.map((sq) => {
                      const isWinner = sq.rank === 1;
                      return (
                        <tr
                          key={`${item.productName}-${sq.supplierId}`}
                          className={
                            isWinner ? 'bg-[#16A34A]/5' : 'hover:bg-[#F7F6F1]/50'
                          }
                        >
                          <td className="whitespace-nowrap px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                isWinner
                                  ? 'bg-[#14532D] text-white'
                                  : 'bg-[#F7F6F1] text-[#4B5563]'
                              }`}
                            >
                              #{sq.rank} {isWinner ? 'Óptimo' : ''}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#111814]">
                              [{sq.supplierId}] {sq.supplierName}
                            </div>
                            {sq.notes && (
                              <div className="mt-0.5 text-xs text-[#4B5563]">
                                {sq.notes}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#4B5563]">
                            <div className="text-[#111814]">{sq.originalPresentation}</div>
                            <div>{sq.originalCurrency}</div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#111814]">
                            {formatUsd(sq.listPriceUsdPerUnit)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#D97706]">
                            {sq.implicitFinancingCostUsd > 0
                              ? `+${formatUsd(sq.implicitFinancingCostUsd)}`
                              : formatUsd(sq.implicitFinancingCostUsd)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#DC2626]">
                            {sq.hiddenCostsUsd > 0
                              ? `+${formatUsd(sq.hiddenCostsUsd)}`
                              : formatUsd(sq.hiddenCostsUsd)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-sm font-bold tabular-nums text-[#111814]">
                            {formatUsd(sq.effectiveRealPriceUsdPerUnit)}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#4B5563]">
                            {sq.paymentTerms}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Costos ocultos y equivalencias */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#D97706]" strokeWidth={1.75} />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#111814]">
              Costos ocultos detectados
            </h3>
          </div>
          {hiddenCostsDetected.length === 0 ? (
            <p className="text-xs text-[#4B5563]">
              No se detectaron sobrecostos ocultos significativos.
            </p>
          ) : (
            <ul className="space-y-3">
              {hiddenCostsDetected.map((alert, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-[#D97706]/25 bg-[#D97706]/5 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#111814]">
                      [{alert.supplierId}] {alert.supplierName} — {alert.category}
                    </span>
                    <span className="shrink-0 rounded bg-[#DC2626]/10 px-2 py-0.5 font-mono font-bold tabular-nums text-[#DC2626]">
                      +{formatUsd(alert.estimatedImpactUsd)}
                    </span>
                  </div>
                  <p className="mt-1 text-[#4B5563]">{alert.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-[#0F766E]" strokeWidth={1.75} />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#111814]">
              Equivalencias de principio activo y unidades
            </h3>
          </div>
          <ul className="space-y-2">
            {activeIngredientEquivalences.map((eq, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-lg border border-[#0F766E]/20 bg-[#0F766E]/5 p-3 text-xs text-[#111814]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" />
                <span>{eq}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Mensajes WhatsApp */}
      {showNegotiation && (
        <div className="overflow-hidden rounded-xl border border-[#E2E5DF] bg-white p-4 sm:p-6">
          <div className="mb-4 border-b border-[#E2E5DF] pb-4">
            <h3 className="text-base font-bold text-[#111814]">
              Mensajes listos para negociar por WhatsApp
            </h3>
            <p className="mt-0.5 text-xs text-[#4B5563]">
              {negotiationMessages.splitPurchaseSummary}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex min-w-0 flex-col rounded-xl border border-[#15803D]/25 bg-[#15803D]/5 p-4">
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                    Orden de compra — Principal
                  </span>
                  <h4 className="truncate text-sm font-bold text-[#111814]">
                    {negotiationMessages.winnerSupplierName}
                  </h4>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(negotiationMessages.winnerWhatsappOrder, 'winner')
                    }
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E2E5DF] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111814] hover:border-[#14532D]"
                  >
                    {copiedField === 'winner' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#15803D]" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copiar
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      negotiationMessages.winnerWhatsappOrder
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#14532D] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0f3f22]"
                  >
                    <Send className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
              <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#E2E5DF] bg-white p-3 font-sans text-xs leading-relaxed text-[#111814]">
                {negotiationMessages.winnerWhatsappOrder}
              </pre>
            </div>

            <div className="flex min-w-0 flex-col rounded-xl border border-[#D97706]/25 bg-[#D97706]/5 p-4">
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                    Contraoferta estratégica
                  </span>
                  <h4 className="truncate text-sm font-bold text-[#111814]">
                    {negotiationMessages.runnerUpSupplierName}
                  </h4>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        negotiationMessages.runnerUpCounterOffer,
                        'runnerUp'
                      )
                    }
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E2E5DF] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111814] hover:border-[#D97706]"
                  >
                    {copiedField === 'runnerUp' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#15803D]" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copiar
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      negotiationMessages.runnerUpCounterOffer
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#D97706] px-2.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Send className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
              <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#E2E5DF] bg-white p-3 font-sans text-xs leading-relaxed text-[#111814]">
                {negotiationMessages.runnerUpCounterOffer}
              </pre>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
