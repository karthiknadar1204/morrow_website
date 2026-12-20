"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  disableAnalytics,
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
  const [editing, setEditing] = useState(false);
  const settings = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const title = titles[pathname];
  const available = choice !== null && location.origin === origin && !!title;
  const allowed = available && choice === "allowed";
  const open = editing || choice === "pending";

  useEffect(() => {
    if (allowed) viewPage(measurementId, origin + pathname, title);
    else if (location.origin === origin)
      disableAnalytics(choice === "declined");
  }, [allowed, choice, measurementId, origin, pathname, title]);

  useEffect(() => {
    if (editing) panel.current?.focus();
  }, [editing]);

  function close() {
    if (editing) settings.current?.focus();
    setEditing(false);
  }

  function choose(value: "allowed" | "declined") {
    saveChoice(value);
    close();
  }

  if (!available) return null;
  return (
    <>
      <button
        className="analyticsSettings"
        ref={settings}
        aria-expanded={open}
        onClick={() => setEditing(true)}
      >
        Analytics settings
      </button>
      {open && (
        <section
          className="analyticsChoice"
          aria-label="Website analytics"
          ref={panel}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <p>
            {editing && choice !== "pending" && (
              <strong>Analytics is {allowed ? "on" : "off"}. </strong>
            )}
            Allow Google Analytics cookies to measure page visits, sample joins
            and interest in pricing?{" "}
            <Link href="/privacy#website-analytics">Privacy details</Link>
          </p>
          <div>
            <button onClick={() => choose("declined")}>Decline</button>
            <button onClick={() => choose("allowed")}>Allow</button>
          </div>
        </section>
      )}
      {allowed && (
        <>
          <Script id="analytics-queue">
            {
              "window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments)}"
            }
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
            referrerPolicy="no-referrer"
          />
        </>
      )}
    </>
  );
}
