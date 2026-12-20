import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
      <Link className="button primary topbuy" href="/#pricing">
        View license <ArrowUpRight size={16} />
      </Link>
      <MobileNav />
    </header>
  );
}

export function Footer() {
  return (
    <footer className="wrap">
      <Brand />
      <nav aria-label="Footer">
        <Link href="/license">License guide</Link>
        <Link href="/support">Support</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </nav>
      <small>© 2026 Morrow</small>
    </footer>
  );
}
