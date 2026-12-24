import './globals.css';

export const metadata = {
  title: 'Last Look',
  description: 'Paste the instructions and your work, and see what they asked for that you left out.',
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
