'use client';

import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  FlaskConical,
  MessageSquare,
  Send,
  Split,
  TrendingDown,
} from 'lucide-react';
import { useState } from 'react';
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
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [copiedField, setCopiedField] = useState<'winner' | 'runnerUp' | null>(
    null
  );

  const {
    executiveSummary,
    normalizedItems,
    hiddenCostsDetected,
    activeIngredientEquivalences,
    negotiationMessages,
  } = result;

  const handleCopy = async (text: string, field: 'winner' | 'runnerUp') => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <section className="space-y-6">
      {/* 1. Tarjeta Destacada: Recomendación Óptima de Compra */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                <Award className="h-3.5 w-3.5" />
                Recomendación Óptima de Compra
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
                <Split className="h-3.5 w-3.5 text-amber-300" />
                {executiveSummary.strategyType === 'split_purchase'
                  ? 'Estrategia: Compra Dividida por Ítem'
                  : 'Estrategia: Adjudicación a Proveedor Único'}
              </span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">
              {executiveSummary.optimalStrategyTitle}
            </h2>

            <p className="text-sm font-medium text-emerald-200">
              {executiveSummary.recommendedSupplierSummary}
            </p>

            <p className="text-sm leading-relaxed text-slate-300">
              {executiveSummary.explanation}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <div className="rounded-xl bg-white/10 px-5 py-4 backdrop-blur-sm ring-1 ring-white/15">
              <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-emerald-300">
                <TrendingDown className="h-4 w-4" />
                Ahorro Total Estimado
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">
                  {formatUsd(executiveSummary.totalSavingsUsd)}
                </span>
                <span className="rounded-md bg-emerald-500/30 px-2 py-0.5 text-xs font-bold text-emerald-200">
                  -{executiveSummary.savingsPercentage.toFixed(1)}%
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Inversión óptima total:{' '}
                <strong className="text-white">
                  {formatUsd(executiveSummary.totalEstimatedCostUsd)}
                </strong>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowNegotiation((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm transition-all hover:bg-emerald-400 active:scale-[0.99]"
            >
              <MessageSquare className="h-4 w-4" />
              {showNegotiation
                ? 'Ocultar Mensajes de Negociación'
                : 'Generar Orden de Compra / Negociación'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Panel de Mensajes WhatsApp (Orden de Compra y Contraoferta) */}
      {showNegotiation && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-col gap-1 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Mensajes Listos para WhatsApp
              </h3>
              <p className="text-xs text-slate-500">
                {negotiationMessages.splitPurchaseSummary}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Ganador */}
            <div className="flex flex-col rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Orden de Compra — Ganador
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">
                    {negotiationMessages.winnerSupplierName}
                  </h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        negotiationMessages.winnerWhatsappOrder,
                        'winner'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    {copiedField === 'winner' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copiar
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      negotiationMessages.winnerWhatsappOrder
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
              <pre className="whitespace-pre-wrap rounded-lg border border-emerald-100 bg-white p-3 font-sans text-xs leading-relaxed text-slate-700">
                {negotiationMessages.winnerWhatsappOrder}
              </pre>
            </div>

            {/* Segundo / Contraoferta */}
            <div className="flex flex-col rounded-xl border border-amber-200 bg-amber-50/40 p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    Contraoferta Estratégica — Segundo
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">
                    {negotiationMessages.runnerUpSupplierName}
                  </h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        negotiationMessages.runnerUpCounterOffer,
                        'runnerUp'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50"
                  >
                    {copiedField === 'runnerUp' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copiar
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      negotiationMessages.runnerUpCounterOffer
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
              <pre className="whitespace-pre-wrap rounded-lg border border-amber-100 bg-white p-3 font-sans text-xs leading-relaxed text-slate-700">
                {negotiationMessages.runnerUpCounterOffer}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* 3. Tabla Comparativa Normalizada por Ítem */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            Tabla Comparativa Normalizada por Unidad Estándar
          </h3>
          <span className="text-xs text-slate-500">
            Precios expresados en USD efectivo equivalente puesto en campo
          </span>
        </div>

        {normalizedItems.map((item) => {
          const sortedQuotes = [...item.supplierQuotes].sort(
            (a, b) => a.rank - b.rank
          );

          return (
            <div
              key={item.productName}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">
                      {item.productName}
                    </h4>
                    <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {item.activeIngredient}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Unidad estándar: <strong>{item.standardUnit}</strong> ·
                    Volumen evaluado: <strong>{item.estimatedQuantity}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    Óptimo: Prov. {item.bestSupplierId} ({item.bestSupplierName})
                  </span>
                  {item.savingsVsWorstPercent > 0 && (
                    <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">
                      -{item.savingsVsWorstPercent.toFixed(1)}% vs peor oferta
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">Ranking</th>
                      <th className="px-4 py-3">Proveedor</th>
                      <th className="px-4 py-3">Presentación / Moneda</th>
                      <th className="px-4 py-3 text-right">Precio Lista</th>
                      <th className="px-4 py-3 text-right">
                        Costo Financ. Implícito
                      </th>
                      <th className="px-4 py-3 text-right">
                        Flete / Costos Ocultos
                      </th>
                      <th className="px-4 py-3 text-right">
                        Precio Efectivo Real
                      </th>
                      <th className="px-4 py-3">Condición</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedQuotes.map((sq) => {
                      const isWinner = sq.rank === 1;
                      return (
                        <tr
                          key={`${item.productName}-${sq.supplierId}`}
                          className={
                            isWinner
                              ? 'bg-emerald-50/50 font-medium'
                              : 'hover:bg-slate-50/70'
                          }
                        >
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                isWinner
                                  ? 'bg-emerald-600 text-white'
                                  : sq.rank === 2
                                    ? 'bg-slate-200 text-slate-800'
                                    : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              #{sq.rank} {isWinner ? 'Óptimo' : ''}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">
                              [{sq.supplierId}] {sq.supplierName}
                            </div>
                            {sq.notes && (
                              <div className="mt-0.5 text-xs text-slate-500">
                                {sq.notes}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            <div>{sq.originalPresentation}</div>
                            <div className="text-slate-400">
                              {sq.originalCurrency}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs text-slate-700">
                            {formatUsd(sq.listPriceUsdPerUnit)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs text-amber-700">
                            {sq.implicitFinancingCostUsd > 0
                              ? `+${formatUsd(sq.implicitFinancingCostUsd)}`
                              : formatUsd(sq.implicitFinancingCostUsd)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs text-rose-700">
                            {sq.hiddenCostsUsd > 0
                              ? `+${formatUsd(sq.hiddenCostsUsd)}`
                              : formatUsd(sq.hiddenCostsUsd)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-sm font-bold text-slate-900">
                            {formatUsd(sq.effectiveRealPriceUsdPerUnit)}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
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

      {/* 4. Auditoría de Costos Ocultos y Equivalencias */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Costos Ocultos y Trucos Comerciales Detectados
            </h3>
          </div>
          {hiddenCostsDetected.length === 0 ? (
            <p className="text-xs text-slate-500">
              No se detectaron sobrecostos ocultos significativos.
            </p>
          ) : (
            <ul className="space-y-3">
              {hiddenCostsDetected.map((alert, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-amber-100 bg-amber-50/50 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      [{alert.supplierId}] {alert.supplierName} —{' '}
                      {alert.category}
                    </span>
                    <span className="shrink-0 rounded bg-rose-100 px-2 py-0.5 font-mono font-bold text-rose-800">
                      +{formatUsd(alert.estimatedImpactUsd)}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">{alert.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-sky-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-sky-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Equivalencias de Principios Activos y Unidades
            </h3>
          </div>
          <ul className="space-y-2">
            {activeIngredientEquivalences.map((eq, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-lg border border-sky-100 bg-sky-50/40 p-3 text-xs text-slate-700"
              >
                <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                <span>{eq}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
