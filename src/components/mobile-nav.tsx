"use client";

import Link from "next/link";
import { useRef } from "react";
import { Menu, X } from "lucide-react";

export function MobileNav() {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => ref.current?.removeAttribute("open");
  return (
    <details
      className="mobileNav"
      ref={ref}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          close();
          ref.current?.querySelector("summary")?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <summary aria-label="Navigation menu">
        <Menu />
        <X />
      </summary>
      <nav aria-label="Mobile" onClick={close}>
        <Link href="/#features">Features</Link>
        <Link href="/#pricing">Pricing</Link>
        <Link href="/#faq">FAQ</Link>
        <Link href="/support">Support</Link>
      </nav>
    </details>
  );
}
