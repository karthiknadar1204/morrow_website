import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/latin-italic.css";
import "./globals.css";
import { product, siteOrigin } from "@/lib/product";
import { Footer } from "@/components/chrome";

export const metadata: Metadata = {
  title: { default: product.title, template: "%s · Morrow" },
  description: product.description,
  metadataBase: siteOrigin ? new URL(siteOrigin) : null,
  verification:
    siteOrigin === "https://meetmorrow.space"
      ? { other: { "msvalidate.01": "A94B4C51DC5413DC065A89A32676395E" } }
      : undefined,
  robots: siteOrigin
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
        <Footer />
      </body>
    </html>
  );
}
