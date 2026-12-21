import { NextResponse } from 'next/server';

interface DolarApiRow {
  casa: string;
  compra: number;
  venta: number;
  fechaActualizacion?: string;
}

export async function GET() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch('https://dolarapi.com/v1/dolares', {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      next: { revalidate: 300 },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = (await res.json()) as DolarApiRow[];
    const oficial = data.find((r) => r.casa === 'oficial');
    const mep = data.find((r) => r.casa === 'bolsa');
    const mayorista = data.find((r) => r.casa === 'mayorista');

    return NextResponse.json(
      {
        oficial: oficial ? Math.round(oficial.venta) : 1180,
        mep: mep ? Math.round(mep.venta) : 1195,
        mayorista: mayorista ? Math.round(mayorista.venta) : 1150,
        source: 'dolarapi',
        updatedAt: oficial?.fechaActualizacion ?? new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, s-maxage=300' } }
    );
  } catch {
    return NextResponse.json({
      oficial: 1180,
      mep: 1195,
      mayorista: 1150,
      source: 'fallback',
      updatedAt: new Date().toISOString(),
    });
  } finally {
    clearTimeout(timer);
  }
}
