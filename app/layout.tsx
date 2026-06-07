import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vinprovningsappen v24.3',
  description: 'Verified Verified Layered Speaker Notes'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="sv"><body>{children}</body></html>;
}
