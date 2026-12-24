import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "sonner";
import { I18nProvider } from "@/lib/i18n/client";
import { getLocale } from "@/lib/i18n/server";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Velqor", template: "%s · Velqor" },
  description: "Trading journal & performance statistics.",
  appleWebApp: { capable: true, title: "Velqor", statusBarStyle: "black" },
};

export const viewport: Viewport = { themeColor: "#0a0908" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-bg text-fg">
        <I18nProvider locale={locale}>{children}</I18nProvider>
        <Toaster theme="dark" position="bottom-right" toastOptions={{ style: { background: "#1E1A16", border: "1px solid #2D2620", color: "#F3EDE4" } }} />
      </body>
    </html>
  );
}
