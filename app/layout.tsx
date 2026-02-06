import './globals.css';
import type { Metadata } from 'next';
import { Bebas_Neue, IBM_Plex_Sans } from 'next/font/google';

const bodyFont = IBM_Plex_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600', '700']
});

const displayFont = Bebas_Neue({
  subsets: ['latin'],
  variable: '--font-display',
  weight: '400'
});

export const metadata: Metadata = {
  title: 'Super Bowl LX Watchparty Tippspiel',
  description: 'Tippspiel fuer die Super Bowl LX Watchparty.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className={`${bodyFont.variable} ${displayFont.variable} font-body`}>{children}</body>
    </html>
  );
}
