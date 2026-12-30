import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { Comments } from "@/components/Comments";
import { Header } from "@/components/Header";
import type { Lang } from "@/i18n";
import { href } from "@/i18n/routes";
import { UI } from "@/i18n/ui";
import { SITE_URL } from "@/lib/site";
import "@/app/globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

/** Lo que se ve al compartir un enlace. La imagen va aquí: cada idioma tiene su layout raíz y la imagen está en public/ */
export const openGraph = (lang: Lang): NonNullable<Metadata["openGraph"]> => ({
  type: "website", siteName: "easynat", images: "/opengraph-image.png",
  locale: lang === "en" ? "en_US" : "es_ES", alternateLocale: lang === "en" ? "es_ES" : "en_US",
});

export const rootMetadata = (lang: Lang): Metadata => ({
  metadataBase: new URL(SITE_URL),
  title: { default: UI[lang].siteTitle, template: "%s · easynat" },
  description: UI[lang].siteDescription,
  keywords: UI[lang].keywords,
  openGraph: openGraph(lang),
  twitter: { card: "summary_large_image" },
  // Código de verificación de Google Search Console (la etiqueta meta "google-site-verification"): en .env.local o al compilar
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
});

/** El documento de cada idioma: <html>, cabecera, pie y comentarios */
export default function Root({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Header lang={lang} />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border py-8 text-center text-sm text-muted">
          easynat · {UI[lang].footer} · <Link href={href(lang, "/privacy")} className="underline">{UI[lang].privacy}</Link>
        </footer>
        <Comments />
      </body>
    </html>
  );
}
