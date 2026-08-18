import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'WareIQ — Smart Warehouse Operations & Decision Platform',
  description: "Don't just manage your warehouse. Make it smarter. Real-time fulfillment intelligence and autonomous operational decision engine.",
  openGraph: {
    title: 'WareIQ — Smart Warehouse Operations & Decision Platform',
    description: "Don't just manage your warehouse. Make it smarter.",
    type: 'website',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="dark bg-[#080B11] text-slate-100">
      <body className="min-h-screen bg-[#080B11] antialiased selection:bg-cyan-500 selection:text-slate-950 font-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
