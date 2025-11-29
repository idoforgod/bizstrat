import React from 'react';
import type { Metadata } from 'next';
import { Noto_Sans_KR } from 'next/font/google';
import './globals.css';
import Providers from '../components/providers';

const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700', '900'],
  variable: '--font-noto-sans-kr',
});

export const metadata: Metadata = {
  title: 'BizStrategist AI - Intelligent Business Planning',
  description: 'AI-powered Business Strategy Generator that transforms research documents into actionable execution plans.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={`${notoSansKR.variable} font-sans bg-[#f7f7f7] text-[#111] antialiased`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}