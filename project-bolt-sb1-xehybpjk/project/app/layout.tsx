import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { SessionProvider } from 'next-auth/react';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Car X.ai - AI-Powered Car Search & Comparison',
  description: 'Find, compare, and analyze cars with advanced AI. Get real-time pricing, detailed specs, and expert recommendations.',
  keywords: 'cars, automotive, AI, search, compare, pricing, specifications',
  authors: [{ name: 'Car X.ai' }],
  openGraph: {
    title: 'Car X.ai - AI-Powered Car Search & Comparison',
    description: 'Find, compare, and analyze cars with advanced AI. Get real-time pricing, detailed specs, and expert recommendations.',
    type: 'website',
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <SessionProvider>
          {children}
          <Toaster richColors position="top-right" />
        </SessionProvider>
      </body>
    </html>
  );
}