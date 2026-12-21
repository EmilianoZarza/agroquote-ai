# AgroQuote AI

[![License: MIT](https://img.shields.io/badge/License-MIT-14532D.svg)](LICENSE)

Comparador inteligente de cotizaciones de insumos agropecuarios para el mercado argentino.  
Normaliza presentaciones distintas, monedas (USD/ARS), tasas financieras implícitas, fletes y equivalencias de principio activo — y genera órdenes de compra / contraofertas listas para WhatsApp y exportación a Excel.

## Funcionalidades principales (`v0.2.0`)

- **Texto o foto de presupuesto:** pegá mensajes de WhatsApp, emails, `.txt/.csv` o subí imágenes (`JPG`, `PNG`, `WEBP`) de hasta 3 proveedores.
- **NVIDIA NIM (`nvidia/nemotron-3.5-super-vl-120b-a12b`):** modelo multimodal nativo con `enable_thinking: false` por defecto para respuestas JSON limpias y sin truncar, validación **Zod** y fallback opcional (`NVIDIA_FALLBACK_MODEL`).
- **Dólar en vivo (`/api/fx`):** botones rápidos *Oficial* y *MEP* desde DolarApi con caché y fallback seguro.
- **Comparativa visual:** barras horizontales por proveedor, tabla `tabular-nums`, costos ocultos detectados y equivalencias de principio activo.
- **Ejemplo resuelto sin API key:** botón *Ver ejemplo resuelto* para recorrer el dashboard al instante.
- **Exportación Excel/CSV:** UTF-8 BOM + separador `;` listo para Excel Argentina.
- **Mensajes de WhatsApp:** orden de compra y contraoferta estratégica listos para copiar o enviar con `wa.me`.

## Desarrollo local

```bash
npm ci
cp .env.example .env.local
# Configurá NVIDIA_API_KEY en .env.local (https://build.nvidia.com)

npm run dev
npm test         # Vitest (17 tests sin llamadas reales a red)
npm run build
```

## Variables de entorno

```env
NVIDIA_API_KEY=nvapi-tu-clave
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=nvidia/nemotron-3.5-super-vl-120b-a12b
# NVIDIA_FALLBACK_MODEL=opcional
```

## Licencia

MIT © 2026 Emiliano Zarza
