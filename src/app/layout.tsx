import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import "@/components/arc/foundation.css";
import "./tema.css";
import { TabBar } from "@/components/prototipo";
import s from "@/components/prototipo.module.css";

const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  title: "Finanzas",
  description: "Tus tarjetas y gastos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${interTight.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className={s.app}>{children}</div>
        <TabBar />
      </body>
    </html>
  );
}
