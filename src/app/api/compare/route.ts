import { NextResponse } from 'next/server';
import {
  callNvidiaChat,
  DEFAULT_NVIDIA_MODEL,
  extractJsonFromText,
  type NvidiaContentPart,
} from '@/lib/nvidia-client';
import { compareResultSchema } from '@/lib/quote-schema';
import {
  formatQuotesForPrompt,
  validateCompareRequest,
} from '@/lib/validation';
import type { CompareRequest } from '@/types/agroquote';

const SYSTEM_INSTRUCTION = `Eres un Analista Senior de Compras Estratégicas Agropecuarias e Ingeniero Agrónomo especialista en el mercado argentino (soja, maíz, trigo y girasol).

Auditas, normalizas y comparas hasta 3 cotizaciones de insumos enviadas en texto desordenado o imágenes para maximizar el margen bruto del productor o empresa agropecuaria.

REGLAS OBLIGATORIAS:
1. NORMALIZACIÓN DE UNIDADES Y PRINCIPIOS ACTIVOS:
   - Convierte presentaciones (bidones 20L, bolsas 25kg vs 40kg, IBC, toneladas) a una unidad estándar comparable por producto.
   - Ajusta equivalencias de principio activo (ej: Glifosato 48% vs Full II 54%; Atrazina 50% SC vs 90% WDG).
2. NORMALIZACIÓN MONETARIA Y FINANCIERA:
   - Convierte ARS a USD usando el Tipo de Cambio indicado.
   - Calcula el costo financiero implícito de pago diferido / canje / cosecha Mayo usando la tasa mensual de referencia (%).
3. COSTOS OCULTOS:
   - Prorratea fletes no incluidos, gastos administrativos, seguros o retiros en depósito en USD por unidad.
4. COMPRA DIVIDIDA (SPLIT PURCHASE):
   - Evaluá si conviene adjudicar todo a un proveedor o dividir por ítem considerando fletes y bonificaciones.
5. RESPUESTA ESTRICTA EN JSON:
   - Devolvé ÚNICAMENTE un objeto JSON válido (sin texto fuera del JSON) con esta estructura exacta:
{
  "executiveSummary": {
    "optimalStrategyTitle": "string",
    "strategyType": "single_supplier" | "split_purchase",
    "recommendedSupplierSummary": "string",
    "explanation": "string",
    "totalEstimatedCostUsd": number,
    "totalSavingsUsd": number,
    "savingsPercentage": number
  },
  "normalizedItems": [
    {
      "productName": "string",
      "activeIngredient": "string",
      "standardUnit": "string",
      "estimatedQuantity": "string",
      "bestSupplierId": "A" | "B" | "C",
      "bestSupplierName": "string",
      "savingsVsWorstPercent": number,
      "supplierQuotes": [
        {
          "supplierId": "A" | "B" | "C",
          "supplierName": "string",
          "originalPresentation": "string",
          "originalCurrency": "string",
          "listPriceUsdPerUnit": number,
          "implicitFinancingCostUsd": number,
          "hiddenCostsUsd": number,
          "effectiveRealPriceUsdPerUnit": number,
          "paymentTerms": "string",
          "notes": "string",
          "rank": 1 | 2 | 3
        }
      ]
    }
  ],
  "hiddenCostsDetected": [
    {
      "supplierId": "A" | "B" | "C",
      "supplierName": "string",
      "category": "string",
      "description": "string",
      "estimatedImpactUsd": number
    }
  ],
  "activeIngredientEquivalences": ["string"],
  "negotiationMessages": {
    "winnerSupplierName": "string",
    "winnerWhatsappOrder": "string",
    "runnerUpSupplierName": "string",
    "runnerUpCounterOffer": "string",
    "splitPurchaseSummary": "string"
  }
}`;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Falta configurar NVIDIA_API_KEY en el servidor (.env.local o Vercel). Podés probar el "Ver ejemplo resuelto" mientras tanto.',
        },
        { status: 500 }
      );
    }

    const body = (await request.json()) as Partial<CompareRequest>;
    const validation = validateCompareRequest(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { quotes, exchangeRate, monthlyInterestRate } = validation;
    const formattedQuotes = formatQuotesForPrompt(quotes);

    const textPrompt = `PARÁMETROS FINANCIEROS DE REFERENCIA:
- Tipo de cambio actual: ${exchangeRate} ARS / USD
- Tasa mensual de referencia (costo de oportunidad / financiamiento): ${monthlyInterestRate}% mensual

COTIZACIONES RECIBIDAS PARA AUDITAR Y NORMALIZAR:
${formattedQuotes}

Analizá todas las cotizaciones (incluyendo imágenes adjuntas si las hay), normalizá unidades, concentraciones, monedas, fletes y costos financieros implícitos, y devolvé únicamente el JSON requerido en español rioplatense profesional.`;

    const hasImages = quotes.some((q) => Boolean(q.imageDataUrl));
    const userContent: string | NvidiaContentPart[] = hasImages
      ? [
          { type: 'text', text: textPrompt },
          ...quotes.flatMap((q): NvidiaContentPart[] =>
            q.imageDataUrl
              ? [
                  {
                    type: 'text',
                    text: `Imagen adjunta del PROVEEDOR ${q.id} (${q.supplierName || `Proveedor ${q.id}`}):`,
                  },
                  {
                    type: 'image_url',
                    image_url: { url: q.imageDataUrl },
                  },
                ]
              : []
          ),
        ]
      : textPrompt;

    const model = process.env.NVIDIA_MODEL?.trim() || DEFAULT_NVIDIA_MODEL;
    const fallbackModel = process.env.NVIDIA_FALLBACK_MODEL?.trim();

    const { content, modelUsed } = await callNvidiaChat({
      apiKey,
      baseUrl: process.env.NVIDIA_BASE_URL,
      model,
      fallbackModel,
      temperature: 0.1,
      maxTokens: 4096,
      messages: [
        { role: 'system', content: SYSTEM_INSTRUCTION },
        { role: 'user', content: userContent },
      ],
    });

    const jsonString = extractJsonFromText(content);
    const parsedRaw: unknown = JSON.parse(jsonString);
    const validated = compareResultSchema.safeParse(parsedRaw);

    if (!validated.success) {
      return NextResponse.json(
        {
          error:
            'El modelo devolvió un formato incompleto. Reintentá el análisis o revisá que las cotizaciones sean legibles.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ...validated.data,
      meta: {
        model: modelUsed,
        provider: 'nvidia-nim',
        analyzedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error en /api/compare:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Error interno al procesar las cotizaciones con NVIDIA NIM.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
