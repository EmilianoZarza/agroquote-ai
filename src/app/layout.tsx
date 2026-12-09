import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AgroQuote AI | Comparador Inteligente de Licitaciones Agropecuarias',
  description:
    'Normalización de cotizaciones agropecuarias, detección de costos ocultos, tasas implícitas y generación de órdenes de compra con Gemini AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
