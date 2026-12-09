import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import type { CompareRequest, CompareResult } from '@/types/agroquote';

const COMPARE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    executiveSummary: {
      type: 'object',
      properties: {
        optimalStrategyTitle: {
          type: 'string',
          description: 'Título corto y ejecutivo de la recomendación óptima de compra.',
        },
        strategyType: {
          type: 'string',
          enum: ['single_supplier', 'split_purchase'],
          description: 'Si conviene comprar todo a un proveedor o dividir la compra por ítem.',
        },
        recommendedSupplierSummary: {
          type: 'string',
          description: 'Resumen concreto de a quién comprar cada insumo.',
        },
        explanation: {
          type: 'string',
          description: 'Explicación financiera y agronómica detallada de por qué conviene esta estrategia.',
        },
        totalEstimatedCostUsd: {
          type: 'number',
          description: 'Costo total estimado en USD siguiendo la estrategia óptima.',
        },
        totalSavingsUsd: {
          type: 'number',
          description: 'Ahorro total estimado en USD frente a la peor alternativa o compra sin optimizar.',
        },
        savingsPercentage: {
          type: 'number',
          description: 'Porcentaje de ahorro estimado (0 a 100).',
        },
      },
      required: [
        'optimalStrategyTitle',
        'strategyType',
        'recommendedSupplierSummary',
        'explanation',
        'totalEstimatedCostUsd',
        'totalSavingsUsd',
        'savingsPercentage',
      ],
    },
    normalizedItems: {
      type: 'array',
      description: 'Lista de productos comparados normalizados a una unidad estándar comparable.',
      items: {
        type: 'object',
        properties: {
          productName: { type: 'string' },
          activeIngredient: { type: 'string' },
          standardUnit: {
            type: 'string',
            description: 'Unidad estándar usada para comparar (ej: USD/Litro eq. 48%, USD/Bolsa 40kg).',
          },
          estimatedQuantity: {
            type: 'string',
            description: 'Cantidad total de referencia evaluada (ej: 2.000 Litros eq.).',
          },
          bestSupplierId: { type: 'string', enum: ['A', 'B', 'C'] },
          bestSupplierName: { type: 'string' },
          savingsVsWorstPercent: { type: 'number' },
          supplierQuotes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                supplierId: { type: 'string', enum: ['A', 'B', 'C'] },
                supplierName: { type: 'string' },
                originalPresentation: { type: 'string' },
                originalCurrency: { type: 'string' },
                listPriceUsdPerUnit: {
                  type: 'number',
                  description: 'Precio lista normalizado por unidad estándar en USD antes de costos ocultos/financieros.',
                },
                implicitFinancingCostUsd: {
                  type: 'number',
                  description: 'Costo financiero implícito o explícito por plazo/canje por unidad estándar en USD.',
                },
                hiddenCostsUsd: {
                  type: 'number',
                  description: 'Fletes, gastos administrativos o retiros en depósito prorrateados por unidad estándar en USD.',
                },
                effectiveRealPriceUsdPerUnit: {
                  type: 'number',
                  description: 'Precio efectivo real puesto en campo en USD por unidad estándar.',
                },
                paymentTerms: { type: 'string' },
                notes: { type: 'string' },
                rank: { type: 'integer', description: '1 para el más conveniente, 2 segundo, 3 tercero.' },
              },
              required: [
                'supplierId',
                'supplierName',
                'originalPresentation',
                'originalCurrency',
                'listPriceUsdPerUnit',
                'implicitFinancingCostUsd',
                'hiddenCostsUsd',
                'effectiveRealPriceUsdPerUnit',
                'paymentTerms',
                'notes',
                'rank',
              ],
            },
          },
        },
        required: [
          'productName',
          'activeIngredient',
          'standardUnit',
          'estimatedQuantity',
          'bestSupplierId',
          'bestSupplierName',
          'savingsVsWorstPercent',
          'supplierQuotes',
        ],
      },
    },
    hiddenCostsDetected: {
      type: 'array',
      description: 'Alertas de costos ocultos, recargos financieros o condiciones desfavorables detectadas.',
      items: {
        type: 'object',
        properties: {
          supplierId: { type: 'string', enum: ['A', 'B', 'C'] },
          supplierName: { type: 'string' },
          category: { type: 'string' },
          description: { type: 'string' },
          estimatedImpactUsd: { type: 'number' },
        },
        required: ['supplierId', 'supplierName', 'category', 'description', 'estimatedImpactUsd'],
      },
    },
    activeIngredientEquivalences: {
      type: 'array',
      description: 'Explicación de conversiones de unidades y equivalencias de principios activos aplicadas.',
      items: { type: 'string' },
    },
    negotiationMessages: {
      type: 'object',
      properties: {
        winnerSupplierName: { type: 'string' },
        winnerWhatsappOrder: {
          type: 'string',
          description: 'Mensaje profesional listo para copiar y enviar por WhatsApp confirmando la orden de compra.',
        },
        runnerUpSupplierName: { type: 'string' },
        runnerUpCounterOffer: {
          type: 'string',
          description: 'Mensaje de contraoferta por WhatsApp al segundo proveedor pidiendo igualar condiciones.',
        },
        splitPurchaseSummary: {
          type: 'string',
          description: 'Resumen operativo si aplica compra dividida entre proveedores.',
        },
      },
      required: [
        'winnerSupplierName',
        'winnerWhatsappOrder',
        'runnerUpSupplierName',
        'runnerUpCounterOffer',
        'splitPurchaseSummary',
      ],
    },
  },
  required: [
    'executiveSummary',
    'normalizedItems',
    'hiddenCostsDetected',
    'activeIngredientEquivalences',
    'negotiationMessages',
  ],
};

const SYSTEM_INSTRUCTION = `Eres un Analista Senior de Compras Estratégicas Agropecuarias e Ingeniero Agrónomo especialista en el mercado argentino (campañas de soja, maíz, trigo y girasol).

Tu misión es auditar, normalizar y comparar hasta 3 cotizaciones de insumos agropecuarios enviadas en formato desordenado (WhatsApp, PDF pegado, texto libre) para maximizar el margen bruto del productor o empresa agropecuaria.

REGLAS DE ANÁLISIS OBLIGATORIAS:
1. NORMALIZACIÓN DE UNIDADES Y PRINCIPIOS ACTIVOS:
   - Convierte todas las presentaciones (bidones de 20L, bolsas de 25kg vs 40kg, toneladas, IBC) a una unidad estándar comparable por producto.
   - Detecta equivalencias de principio activo (ej: Glifosato 48% SL vs Full II 54% sal potásica; Atrazina 50% SC líquida vs Atrazina 90% WDG granulada). Ajusta el precio al equivalente de dosis efectiva por hectárea o litro equivalente.
2. NORMALIZACIÓN MONETARIA Y FINANCIERA:
   - Convierte precios en Pesos Argentinos (ARS) a USD usando el Tipo de Cambio provisto por el usuario.
   - Evalúa el costo financiero: compara Pago Contado vs Pago Diferido / Canje / Pago a Cosecha Mayo usando la Tasa Mensual de Referencia (%) provista.
   - Si un proveedor ofrece "financiación sin interés" a 150-180 días pero con precio lista inflado, o si cobra un interés explícito (ej: 2,2% mensual), calcula el valor presente neto / costo financiero implícito para llevar todo a base comparable "USD Efectivo Real hoy puesto en campo".
   - Si conviene pagar contado tomando capital a la tasa de referencia o viceversa, indícalo claramente.
3. DETECCIÓN DE COSTOS OCULTOS Y TRUCOS COMERCIALES:
   - Identifica fletes no incluidos, gastos administrativos, seguros, comisiones de descarga o retiros en depósito lejano, prorrateando su impacto en USD por unidad.
   - Detecta descuentos por volumen o bonificaciones que cambien el ranking.
4. COMPRA DIVIDIDA (SPLIT PURCHASE):
   - Evalúa si conviene adjudicar toda la licitación a un solo proveedor o dividir la compra comprando cada ítem al proveedor más competitivo (siempre considerando si el flete mínimo o descuento por volumen se pierde al dividir).
5. COMUNICACIÓN PARA WHATSAPP:
   - Redacta mensajes claros, firmes y profesionales en español rioplatense/empresarial listos para enviar por WhatsApp: una Orden de Compra al ganador (o ganadores) detallando precios, condiciones y bonificaciones acordadas, y una Contraoferta estratégica al segundo mejor proveedor.`;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Falta configurar GEMINI_API_KEY en las variables de entorno (.env.local).',
        },
        { status: 500 }
      );
    }

    const body = (await request.json()) as Partial<CompareRequest>;
    const quotes = (body.quotes ?? []).filter(
      (q) => q && typeof q.rawText === 'string' && q.rawText.trim().length > 0
    );

    if (quotes.length < 2) {
      return NextResponse.json(
        {
          error:
            'Ingresá al menos 2 cotizaciones con contenido para realizar la comparativa.',
        },
        { status: 400 }
      );
    }

    const exchangeRate = Number(body.exchangeRate);
    const monthlyInterestRate = Number(body.monthlyInterestRate);

    if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      return NextResponse.json(
        { error: 'El tipo de cambio debe ser un número mayor a 0.' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(monthlyInterestRate) || monthlyInterestRate < 0) {
      return NextResponse.json(
        { error: 'La tasa mensual de referencia debe ser mayor o igual a 0.' },
        { status: 400 }
      );
    }

    const formattedQuotes = quotes
      .map(
        (q) =>
          `=== PROVEEDOR ${q.id}: ${q.supplierName.trim() || `Proveedor ${q.id}`} ===\n${q.rawText.trim()}`
      )
      .join('\n\n');

    const prompt = `PARÁMETROS FINANCIEROS DE REFERENCIA:
- Tipo de cambio actual: ${exchangeRate} ARS / USD
- Tasa mensual de referencia (costo de oportunidad / financiamiento): ${monthlyInterestRate}% mensual

COTIZACIONES RECIBIDAS PARA AUDITAR Y NORMALIZAR:
${formattedQuotes}

Analizá todas las cotizaciones en simultáneo, normalizá unidades, concentraciones de principio activo, monedas, fletes y costos financieros implícitos, y devolvé el resultado estructurado en JSON.`;

    const ai = new GoogleGenAI({ apiKey });

    // Nota: gemini-2.5-flash está deprecado en @google/genai; usamos gemini-4-hydrogen.
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: SYSTEM_INSTRUCTION,
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: COMPARE_RESPONSE_SCHEMA,
      },
    });

    const outputText = interaction.output_text;
    if (!outputText) {
      return NextResponse.json(
        { error: 'El modelo no devolvió una respuesta válida.' },
        { status: 502 }
      );
    }

    const parsed: CompareResult = JSON.parse(outputText);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Error en /api/compare:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Error interno al procesar las cotizaciones.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
