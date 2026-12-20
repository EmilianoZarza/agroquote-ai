# AgroQuote AI — Comparador Inteligente de Licitaciones y Presupuestos de Insumos

[![CI](https://github.com/EmilianoZarza/agroquote-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/EmilianoZarza/agroquote-ai/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-violet.svg)](LICENSE)

**AgroQuote AI** es un tablero ejecutivo impulsado por Inteligencia Artificial diseñado para empresas agropecuarias, administradores de campos e ingenieros agrónomos. Audita, normaliza y compara en segundos hasta 3 cotizaciones desordenadas de insumos agrícolas (herbicidas, fungicidas, semillas, fertilizantes) recibidas por WhatsApp, correo electrónico o texto de PDF.

---

## Impacto Financiero en Compras Agropecuarias

En el agro argentino, comparar presupuestos "a ojo" suele generar pérdidas significativas de margen bruto debido a distorsiones comerciales frecuentes:

- **Precios lista engañosos:** Un proveedor ofrece el precio por litro más bajo en lista, pero agrega un 4,5% de flete, gastos administrativos de descarga y recargos financieros.
- **Asimetría de presentaciones y principios activos:** Comparar bidones de 20L frente a litros sueltos, bolsas de 25 kg frente a 40 kg, o formulaciones con distinta concentración (ej. *Glifosato 48% SL* vs *Full II 54%*, o *Atrazina 50% líquida* vs *Atrazina 90% WDG granulada*).
- **Distorsión monetaria y financiera:** Cotizaciones mezcladas en Pesos Argentinos (ARS), USD Oficial BNA y USD Billete, combinando pagos de contado contra pagos a cosecha / canje mayo con tasas implícitas ocultas.

**AgroQuote AI** traduce todas las propuestas a una única métrica comparable: **Precio Efectivo Real en USD por unidad estándar puesta en campo**, permitiendo incluso detectar cuándo conviene una **compra dividida (split purchase)** entre múltiples proveedores.

---

## Cómo Normaliza Unidades, Principios Activos y Tasas Implícitas

1. **Normalización Agronómica:** Convierte presentaciones heterogéneas (bidones, bolsas, toneladas, IBC) y ajusta por concentración de principio activo para igualar dosis efectivas.
2. **Normalización Monetaria:** Convierte cotizaciones en ARS a USD utilizando el Tipo de Cambio configurable en el tablero.
3. **Evaluación Financiera (Valor Presente / Costo de Oportunidad):** Aplica la Tasa Mensual de Referencia (%) configurada para calcular el costo financiero implícito de plazos diferidos (ej. Pago a Cosecha 150–180 días vs Contado).
4. **Auditoría de Costos Ocultos:** Prorratea fletes no bonificados, gastos administrativos y costos de retiro en depósito sobre el precio unitario final.
5. **Estrategia de Negociación Automática:** Redacta una Orden de Compra lista para enviar por WhatsApp al proveedor ganador y una Contraoferta estratégica al segundo mejor oferente.

---

## Stack Tecnológico

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Lenguaje:** [TypeScript](https://www.typescriptlang.org/)
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/)
- **Inteligencia Artificial:** [Gemini API](https://ai.google.dev/) mediante el SDK oficial `@google/genai` (modelo `gemini-4-hydrogen` con salidas estructuradas `response_format` JSON Schema — *sustituye al legado `gemini-2.5-flash`*)
- **Despliegue recomendado:** [Vercel](https://vercel.com/)

---

## Configuración y Ejecución Local

### 1. Clonar el repositorio e instalar dependencias

```bash
git clone https://github.com/tu-usuario/agroquote-ai.git
cd agroquote-ai
npm install
```

### 2. Configurar variables de entorno

Copiá el archivo `.env.example` a `.env.local` y agregá tu clave de API de Google Gemini:

```bash
cp .env.example .env.local
```

Editá `.env.local`:

```env
GEMINI_API_KEY=tu_api_key_de_gemini
```

### 3. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en tu navegador. Podés hacer clic en **"Cargar Caso de Prueba (Campaña Soja/Maíz)"** para probar el comparador de inmediato con datos realistas.

### 4. Compilar para producción

```bash
npm run build
npm start
```


---

## Tests

```bash
npm test
```

Incluye tests unitarios con **Vitest** sobre la validación de solicitudes de comparación (mínimo de cotizaciones, tipo de cambio, tasa de referencia) y el formateo de bloques de proveedores para el prompt.
