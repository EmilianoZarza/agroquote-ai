'use client';

import { FileText, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useRef } from 'react';
import type { QuoteInput } from '@/types/agroquote';

interface QuoteInputCardProps {
  quote: QuoteInput;
  onChange: (updated: QuoteInput) => void;
  disabled?: boolean;
}

const BADGE_STYLES: Record<QuoteInput['id'], string> = {
  A: 'bg-[#14532D]/10 text-[#14532D] border-[#14532D]/20',
  B: 'bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]/20',
  C: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/25',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });
}

export function QuoteInputCard({
  quote,
  onChange,
  disabled = false,
}: QuoteInputCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > MAX_IMAGE_BYTES) return;
    try {
      const dataUrl = await readAsDataUrl(file);
      onChange({
        ...quote,
        supplierName:
          quote.supplierName || file.name.replace(/\.[^/.]+$/, ''),
        imageDataUrl: dataUrl,
        imageName: file.name,
        imageMimeType: file.type,
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-[#E2E5DF] bg-white transition-colors hover:border-[#14532D]/40">
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E5DF] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold ${BADGE_STYLES[quote.id]}`}
          >
            {quote.id}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
            Proveedor {quote.id}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => imageInputRef.current?.click()}
            title="Subir foto de presupuesto (leída con NVIDIA Super VL)"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E2E5DF] bg-[#F7F6F1] px-2.5 py-1 text-xs font-medium text-[#111814] transition-colors hover:border-[#14532D] hover:text-[#14532D] disabled:opacity-50"
          >
            <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
            Foto
          </button>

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
            className="inline-flex items-center gap-1 rounded-lg border border-[#E2E5DF] bg-[#F7F6F1] px-2.5 py-1 text-xs font-medium text-[#111814] transition-colors hover:border-[#14532D] hover:text-[#14532D] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            TXT
          </button>

          {(quote.rawText || quote.imageDataUrl) && (
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  id: quote.id,
                  supplierName: '',
                  rawText: '',
                  imageDataUrl: undefined,
                  imageName: undefined,
                  imageMimeType: undefined,
                })
              }
              title="Limpiar cotización"
              className="rounded-lg p-1 text-[#4B5563] transition-colors hover:bg-[#F7F6F1] hover:text-[#DC2626] disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4B5563]">
            Razón social / Proveedor
          </label>
          <input
            type="text"
            disabled={disabled}
            value={quote.supplierName}
            onChange={(e) =>
              onChange({ ...quote, supplierName: e.target.value })
            }
            placeholder={`Ej: AgroInsumos ${quote.id}`}
            className="w-full rounded-lg border border-[#E2E5DF] bg-[#F7F6F1]/50 px-3 py-2 text-sm font-medium text-[#111814] placeholder:text-[#4B5563]/60 focus:border-[#14532D] focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>

        {quote.imageDataUrl && (
          <div className="relative flex items-center gap-3 rounded-lg border border-[#14532D]/20 bg-[#14532D]/5 p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={quote.imageDataUrl}
              alt={quote.imageName ?? 'Foto de presupuesto'}
              className="h-12 w-12 rounded-md border border-[#E2E5DF] object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#111814]">
                {quote.imageName ?? 'Imagen adjunta'}
              </p>
              <p className="text-[11px] text-[#15803D]">
                Lista para leer con Nemotron Super VL
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...quote,
                  imageDataUrl: undefined,
                  imageName: undefined,
                  imageMimeType: undefined,
                })
              }
              className="rounded-md p-1 text-[#4B5563] hover:bg-white hover:text-[#DC2626]"
              title="Quitar imagen"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        )}

        <div className="flex flex-1 flex-col">
          <label className="mb-1 flex items-center justify-between text-xs font-medium text-[#4B5563]">
            <span className="flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-[#4B5563]" strokeWidth={1.75} />
              Texto (WhatsApp, mail o PDF pegado)
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#4B5563]">
              {quote.rawText.length} car.
            </span>
          </label>
          <textarea
            disabled={disabled}
            value={quote.rawText}
            onChange={(e) => onChange({ ...quote, rawText: e.target.value })}
            rows={8}
            placeholder="Pegá la cotización o subí una foto arriba: presentaciones (bidón 20 L, bolsa 25 kg/40 kg), moneda (USD oficial/billete, ARS), flete y plazo de pago..."
            className="w-full flex-1 resize-y rounded-lg border border-[#E2E5DF] bg-[#F7F6F1]/50 p-3 font-mono text-xs leading-relaxed text-[#111814] placeholder:font-sans placeholder:text-[#4B5563]/60 focus:border-[#14532D] focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>
    </div>
  );
}
