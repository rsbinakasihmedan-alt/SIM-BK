import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RS. BINA KASIH — Fleet Management System",
  description:
    "Sistem monitoring armada kendaraan RS. Bina Kasih — Realtime tracking, BBM, maintenance, dan ambulans emergency.",
  keywords: ["fleet management", "kendaraan", "ambulans", "rumah sakit"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} h-full`}>
      <body className="h-full bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
