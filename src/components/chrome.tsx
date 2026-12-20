import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pages, paths } from "@/lib/pages";
import { siteOrigin } from "@/lib/product";
import { AnalyticsSettings, LicenseLink } from "./analytics";
import { MobileNav } from "./mobile-nav";
import { Bloom } from "./marks";

function Brand() {
  return (
    <Link href="/" className="wordmark" aria-label="Morrow home">
      <Bloom size={34} />
      Morrow
    </Link>
  );
}

export function Header() {
  return (
    <header className="top wrap">
      <Brand />
      <nav aria-label="Main">
        <Link href="/#features">Features</Link>
        <Link href="/#pricing">Pricing</Link>
        <Link href="/#faq">FAQ</Link>
        <Link href="/support">Support</Link>
      </nav>
      <LicenseLink className="button primary topbuy" href="/#pricing">
        View license <ArrowUpRight size={16} />
      </LicenseLink>
      <MobileNav />
    </header>
  );
}

export function Footer() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const analyticsEnabled =
    process.env.VERCEL_ENV === "production" &&
    siteOrigin === "https://meetmorrow.space" &&
    measurementId &&
    /^G-[A-Z0-9]+$/.test(measurementId);
  return (
    <footer className="wrap">
      <Brand />
      <nav aria-label="Footer">
        <Link href="/license">License guide</Link>
        <Link href="/support">Support</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        {analyticsEnabled && (
          <AnalyticsSettings
            measurementId={measurementId}
            origin={siteOrigin}
            titles={Object.fromEntries(
              paths.map((key) => ["/" + key, pages[key].title]),
            )}
          />
        )}
      </nav>
      <small>© 2026 Morrow</small>
    </footer>
  );
}
