import localFont from 'next/font/local';
import './globals.css';

const switzer = localFont({ src: './fonts/Switzer-Variable.woff2', weight: '100 900', display: 'swap' });

export const metadata = {
  title: 'Last Look',
  description: 'Paste the instructions and your work, and see what they asked for that you left out.',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#1E3833' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={switzer.className}>
      <body>
        {/* The rough edge of chalk, used on large type and drawn lines. */}
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <filter id="chalk" x="-2%" y="-20%" width="104%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
          </filter>
        </svg>
        {children}
      </body>
    </html>
  );
}
