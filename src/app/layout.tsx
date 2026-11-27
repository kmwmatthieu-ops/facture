import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://facture.ga'),
  title: {
    default: 'Invoice Manager — Gestion des Ventes & Recouvrement (Gabon)',
    template: '%s | Invoice Manager',
  },
  description: 'Application de gestion commerciale pour TPE au Gabon (FCFA). Vente express en moins d’une minute, recherche de soldes en moins de 5 secondes, relances WhatsApp en un clic.',
  keywords: ['facture gabon', 'gestion commerciale gabon', 'recouvrement libreville', 'créances clients fcfa', 'devis gabon'],
  authors: [{ name: 'Invoice Manager Team' }],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://facture.ga',
    siteName: 'Invoice Manager',
    title: 'Invoice Manager — Gestion Commerciale & Recouvrement au Gabon',
    description: 'Enregistrez vos ventes au comptoir en moins d’une minute, suivez vos créances et relancez par WhatsApp en un clic.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Invoice Manager Gabon — Outil de gestion commerciale',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Invoice Manager Gabon',
    description: 'Gestion commerciale express et suivi des crédits clients en FCFA.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
