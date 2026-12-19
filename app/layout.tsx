import type { Metadata } from 'next';
import { Rajdhani } from 'next/font/google';
import './globals.css';
import StoreProvider from './components/provider/StoreProvider';
import { ToastProvider } from './components/provider/ToastProvider';

const rajdhani = Rajdhani({
  subsets: ['latin'],
  variable: '--font-rajdhani',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Organic Fresh',
  description: 'An e-commerce website for organic food products.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${rajdhani.className} antialiased`}>
        <StoreProvider>
          <ToastProvider>{children}</ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
