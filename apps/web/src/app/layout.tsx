import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import EnterpriseShell from '@/components/layout/EnterpriseShell';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'JAMI | Enterprise Ecosystem',
  description: 'Unified AI-enabled modular enterprise ecosystem',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-gray-50 uppercase-sans antialiased text-gray-900">
      <body className={`${inter.className} h-full`}>
        <EnterpriseShell>
          {children}
        </EnterpriseShell>
      </body>
    </html>
  );
}
