import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Camera Test App',
  description: 'Test WhatsApp-like camera capture with react-webcam',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}