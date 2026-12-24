import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './globals.css';

export const metadata = {
  metadataBase: new URL('https://anudeepb.tech'),
  title: 'Last Look',
  description: 'Paste the instructions and your work, and see what they asked for that you left out.',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#101B33' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
