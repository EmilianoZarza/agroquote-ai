import { QuoteInput } from '@/types/agroquote';

export const SAMPLE_CAMPAIGN_CONFIG = {
  exchangeRate: 1180,
  monthlyInterestRate: 3.5,
};

export const SAMPLE_QUOTES: QuoteInput[] = [
  {
    id: 'A',
    supplierName: 'AgroInsumos del Sur S.A.',
    rawText: `PRESUPUESTO #4021 - CAMPAÑA SOJA/MAÍZ 2026
Cliente: Estancia La Esperanza
Moneda: USD Oficial BNA

1) Glifosato 48% SL (suelto / IBC 1000L): USD 3,85 / Litro
   Cantidad cotizada: 2.000 Litros
2) Atrazina 50% SC (líquida): USD 4,60 / Litro
   Cantidad cotizada: 1.200 Litros
3) Semilla Soja DM 46i20 (bolsa 40 kg): USD 44,00 / Bolsa
   Cantidad cotizada: 150 Bolsas

Condiciones comerciales:
- Flete hasta campo: +4,5% sobre subtotal neto.
- Gastos administrativos y logística de descarga: +1,5%.
- Financiación: Canje / Pago a Cosecha Mayo (150 días) con recargo financiero del 2,2% mensual directo sobre factura.
- Precios + IVA (10,5% semillas / 21% agroquímicos).`,
  },
  {
    id: 'B',
    supplierName: 'Cooperativa Agrícola Pampeana',
    rawText: `Hola! Te paso cotización firme por WhatsApp para la campaña:
- Glifosato 48% SL: Bidón x 20L a USD 82,00 c/bidón (equivale a 100 bidones = 2.000 L).
- Atrazina 90% WDG (granulada, doble concentración respecto al 50% líquido!): Bolsa x 10 kg a USD 89,00 c/bolsa (necesitás 66 bolsas = 660 kg para igualar 1.200 L de Atrazina 50%).
- Semilla Soja DM 46i20: Bolsa x 25 kg a USD 26,50 c/bolsa (240 bolsas para igualar 6.000 kg totales).

Condiciones:
- Pago CONTADO 30 días fecha factura (cheque o transferencia USD BNA).
- Flete BONIFICADO en zona (hasta 120 km sin cargo).
- Sin gastos administrativos adicionales.`,
  },
  {
    id: 'C',
    supplierName: 'Distribuidora Pampa Húmeda',
    rawText: `COTIZACIÓN COMERCIAL - PAGO A COSECHA MAYO (180 DÍAS)
- Glifosato Full II 54% (sal potásica): $ 6.150 ARS / Litro (entrega en bidones de 20L, equivale a 1.780 L para cubrir misma dosis i.a.).
- Atrazina 50% SC: USD 5,35 Billete / Litro (pago a cosecha Mayo sin interés explícito, precio cerrado).
- Semilla Soja DM 46i20 (bolsa 40 kg): USD 41,50 / Bolsa — PROMO CONTADO CONTRA ENTREGA (o USD 48,00 a cosecha Mayo).

Notas:
- Descuento especial del 5% adicional en Semilla llevando más de 100 bolsas pago contado.
- Flete incluido en semillas. Agroquímicos retira en depósito Pergamino (costo estimado flete propio USD 350).`,
  },
];
