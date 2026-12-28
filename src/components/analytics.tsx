"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  disableTracking,
  readChoice,
  saveChoice,
  subscribe,
  track,
  viewPage,
} from "@/lib/analytics";

export function LicenseLink({
  children,
  className,
  href,
}: {
  children: React.ReactNode;
  className?: string;
  href: "/#pricing" | "#pricing";
}) {
  return (
    <Link
      className={className}
      href={href}
      onClick={() => track("license_interest")}
    >
      {children}
    </Link>
  );
}

export function AnalyticsSettings({
  measurementId,
  origin,
  titles,
}: {
  measurementId: string;
  origin: string;
  titles: Record<string, string>;
}) {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribe, readChoice, () => null);
  const [mode, setMode] = useState<"initial" | "editing" | "closed">("initial");
  const settings = useRef<HTMLButtonElement>(null);
  const cookieBanner = useRef<HTMLElement>(null);
  const title = titles[pathname];
  const available = choice !== null && location.origin === origin && !!title;
  const allowed = available && choice === "allowed";
  const editing = mode === "editing";
  const open = editing || (mode === "initial" && choice === "pending");

  useEffect(() => {
    if (allowed) viewPage(measurementId, origin + pathname, title);
    else if (location.origin === origin) disableTracking(choice);
  }, [allowed, choice, measurementId, origin, pathname, title]);

  useEffect(() => {
    if (editing) cookieBanner.current?.focus();
  }, [editing]);

  function choose(value: "allowed" | "declined") {
    saveChoice(value);
    if (editing) settings.current?.focus();
    setMode("initial");
  }

  if (!available) return null;
  return (
    <>
      <button
        className="analyticsSettings"
        ref={settings}
        aria-expanded={open}
        onClick={() => setMode("editing")}
      >
        Analytics settings
      </button>
      {open && (
        <section
          className="analyticsChoice"
          aria-label="Website analytics"
          ref={cookieBanner}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            setMode("closed");
            settings.current?.focus();
          }}
        >
          <p>
            {editing && choice !== "pending" && (
              <strong>Analytics is {allowed ? "on" : "off"}. </strong>
            )}
            Allow Google Analytics cookies to measure page visits, sample joins
            and interest in pricing? After the demo, you can also share how you
            heard about Morrow.{" "}
            <Link href="/privacy#website-analytics">Privacy details</Link>
          </p>
          <div>
            <button onClick={() => choose("declined")}>Decline</button>
            <button onClick={() => choose("allowed")}>Allow</button>
          </div>
        </section>
      )}
    </>
  );
}
