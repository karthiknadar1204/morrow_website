import { acquisitionSource, reportedSource } from "./discovery";

declare global {
  interface Window {
    dataLayer?: IArguments[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean;
  }
}

type Choice = "allowed" | "declined";
const consentLocalStorageKey = "morrow.analytics";
let activeId: string | undefined;
let pageLocation: string | undefined;
let storageFailed = false;
let configured = false;

export function readChoice() {
  if (storageFailed) return null;
  try {
    const value = localStorage.getItem(consentLocalStorageKey);
    return value === "allowed" || value === "declined" ? value : "pending";
  } catch {
    return null;
  }
}

export function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("pageshow", notify);
  window.addEventListener(consentLocalStorageKey, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("pageshow", notify);
    window.removeEventListener(consentLocalStorageKey, notify);
  };
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(consentLocalStorageKey, choice);
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(consentLocalStorageKey));
}

export function disableTracking(choice: ReturnType<typeof readChoice>) {
  if (!activeId && choice === null) return;
  if (activeId) {
    window[`ga-disable-${activeId}`] = true;
    window.gtag?.("consent", "update", { analytics_storage: "denied" });
    activeId = undefined;
    pageLocation = undefined;
  }
  for (const cookie of document.cookie.split("; ")) {
    const [name] = cookie.split("=");
    if (!/^_ga(?:_[A-Z0-9]+)?$/i.test(name)) continue;
    const expired = name + "=; Max-Age=0; Path=/; Secure";
    document.cookie = expired;
    document.cookie = expired + "; Domain=" + location.hostname;
  }
}

function queueCommand() {
  const layer = (window.dataLayer ??= []);
  // eslint-disable-next-line prefer-rest-params -- The Google tag command queue requires an Arguments object.
  layer.push(arguments);
}

export function viewPage(id: string, url: string, title: string) {
  if (pageLocation === url || readChoice() !== "allowed") return;
  if (!configured && window[`ga-disable-${id}`]) return;

  window.gtag ??= queueCommand;
  const { gtag } = window;
  const page = { page_location: url, page_title: title, page_referrer: "" };
  const source = configured
    ? {}
    : acquisitionSource(
        document.referrer,
        performance.getEntriesByType("navigation")[0]?.name ?? location.href,
      );
  if (!configured) {
    const settings = {
      ...page,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
      cookie_flags: "SameSite=Lax;Secure",
      ignore_referrer: true,
      send_page_view: false,
    };
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    gtag("set", settings);
    gtag("js", new Date());
    gtag("config", id, settings);
    configured = true;
  } else {
    if (!activeId) {
      window[`ga-disable-${id}`] = false;
      gtag("consent", "update", { analytics_storage: "granted" });
    }
    gtag("set", page);
    gtag("config", id, { ...page, send_page_view: false, update: true });
  }
  pageLocation = url;
  activeId = id;
  gtag("event", "page_view", { ...page, ...source, send_to: id });
  if (!document.getElementById("morrow-analytics")) {
    const script = document.createElement("script");
    script.id = "morrow-analytics";
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(script);
  }
}

export function track(event: "demo_complete" | "license_interest") {
  if (!activeId || readChoice() !== "allowed" || !window.gtag) return false;
  window.gtag("event", event, { send_to: activeId });
  return true;
}

export function reportDiscovery(answer: string): boolean {
  if (
    !activeId ||
    readChoice() !== "allowed" ||
    !window.gtag ||
    window[`ga-disable-${activeId}`]
  )
    return false;
  const source = reportedSource(answer);
  if (!source) return false;
  window.gtag("event", "discovery_response", {
    reported_source: source,
    send_to: activeId,
  });
  return true;
}
