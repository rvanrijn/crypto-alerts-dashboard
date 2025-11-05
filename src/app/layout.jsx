import './globals.css';

export const metadata = {
  title: 'Crypto Trading Dashboard',
  description: 'Trading strategies and alerts dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
