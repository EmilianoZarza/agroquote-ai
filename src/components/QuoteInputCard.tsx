'use client';

import { FileText, Upload, X } from 'lucide-react';
import { useRef } from 'react';
import type { QuoteInput } from '@/types/agroquote';

interface QuoteInputCardProps {
  quote: QuoteInput;
  onChange: (updated: QuoteInput) => void;
  disabled?: boolean;
}

const BADGE_STYLES: Record<QuoteInput['id'], string> = {
  A: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  B: 'bg-sky-100 text-sky-800 border-sky-200',
  C: 'bg-amber-100 text-amber-800 border-amber-200',
};

export function QuoteInputCard({
  quote,
  onChange,
  disabled = false,
}: QuoteInputCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onChange({
        ...quote,
        supplierName:
          quote.supplierName || file.name.replace(/\.[^/.]+$/, ''),
        rawText: text,
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold ${BADGE_STYLES[quote.id]}`}
          >
            {quote.id}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Proveedor {quote.id}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.csv,.md"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            title="Cargar archivo .txt o .csv"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Archivo
          </button>
          {quote.rawText && (
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({ ...quote, supplierName: '', rawText: '' })
              }
              title="Limpiar cotización"
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Razón Social / Nombre del Proveedor
          </label>
          <input
            type="text"
            disabled={disabled}
            value={quote.supplierName}
            onChange={(e) =>
              onChange({ ...quote, supplierName: e.target.value })
            }
            placeholder={`Ej: AgroInsumos ${quote.id}`}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-1 flex-col">
          <label className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              Presupuesto pegado (WhatsApp, email o texto de PDF)
            </span>
            <span className="text-[11px] text-slate-400">
              {quote.rawText.length} car.
            </span>
          </label>
          <textarea
            disabled={disabled}
            value={quote.rawText}
            onChange={(e) => onChange({ ...quote, rawText: e.target.value })}
            rows={9}
            placeholder="Pegá aquí la lista de precios, presentaciones (bidones 20L, bolsas 25kg, toneladas), moneda (USD oficial, billete, ARS) y condiciones de pago o flete..."
            className="w-full flex-1 resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
          />
        </div>
      </div>
    </div>
  );
}
