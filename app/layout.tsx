import type { Metadata } from 'next';
import './globals.css';

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(productionHost ? `https://${productionHost}` : 'http://localhost:3000'),
  title: 'FerroControl | Cartera y ventas',
  description: 'Control de clientes, ventas de materiales, abonos y deudas pendientes.',
  openGraph: {
    title: 'FerroControl',
    description: 'Cartera, ventas y abonos bajo control',
    images: [{ url: '/og.png' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FerroControl',
    description: 'Cartera, ventas y abonos bajo control',
    images: ['/og.png'],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
