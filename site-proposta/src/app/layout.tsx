import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Proposta Comercial | INTERCRON — Data & Cloud Engineering",
  description:
    "Modernização da arquitetura de dados IQVIA, Sell-in e Royalties da INTERCRON em Azure. Proposta comercial interativa por Davi Henrick | Data & Cloud Architecture.",
  icons: {
    icon: "/logo-intercron.png",
    apple: "/logo-intercron.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="bg-slate-950 font-sans text-slate-200 antialiased">
        {children}
      </body>
    </html>
  );
}
