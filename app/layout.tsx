import './globals.css';
import type { Metadata } from 'next';
import { Bebas_Neue, Source_Sans_3 } from 'next/font/google';

const displayFont = Bebas_Neue({
  subsets: ['latin'],
  variable: '--font-display',
  weight: '400'
});

const bodyFont = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '600', '700']
});

export const metadata: Metadata = {
  title: 'Tobis Superbowl Tippspiel',
  description: 'Patriots vs. Seahawks Party-Tippspiel fuer den Super Bowl LX.',
  openGraph: {
    title: 'Tobis Superbowl Tippspiel',
    description: 'Patriots vs. Seahawks • O/U 45.5 • einmalige Abgabe',
    type: 'website'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className={`${displayFont.variable} ${bodyFont.variable} font-body`}>{children}</body>
    </html>
  );
}
