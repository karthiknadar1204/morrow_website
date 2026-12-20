declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean;
  }
}

type Choice = "allowed" | "declined";
const preference = "morrow.analytics";
let activeId: string | undefined;
let pageLocation: string | undefined;
let storageFailed = false;
let configured = false;

export function readChoice() {
  if (storageFailed) return null;
  try {
    const value = localStorage.getItem(preference);
    return value === "allowed" || value === "declined" ? value : "pending";
  } catch {
    return null;
  }
}

export function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("pageshow", notify);
  window.addEventListener(preference, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("pageshow", notify);
    window.removeEventListener(preference, notify);
  };
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(preference, choice);
  } catch {
    storageFailed = true;
  }
  window.dispatchEvent(new Event(preference));
}

export function disableAnalytics(declined: boolean) {
  if (!activeId && !declined) return;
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

function acquisitionSource() {
  if (!document.referrer) return {};
  const host = new URL(document.referrer).hostname.replace(/^www\./, "");
  const sources = new Map([
    ["google.com", "google"],
    ["google.co.in", "google"],
    ["bing.com", "bing"],
    ["search.brave.com", "brave"],
    ["duckduckgo.com", "duckduckgo"],
    ["search.yahoo.com", "yahoo"],
  ]);
  const organic = sources.get(host);
  if (organic) return { campaign_source: organic, campaign_medium: "organic" };
  if (
    [
      "chatgpt.com",
      "gemini.google.com",
      "perplexity.ai",
      "claude.ai",
      "copilot.microsoft.com",
    ].includes(host)
  )
    return { campaign_source: host, campaign_medium: "referral" };
  return {};
}

export function viewPage(id: string, url: string, title: string) {
  const { gtag } = window;
  if (!gtag || pageLocation === url || readChoice() !== "allowed") return;

  if (!configured) {
    if (window[`ga-disable-${id}`]) return;
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    });
    gtag("js", new Date());
    gtag("set", {
      ...acquisitionSource(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
      cookie_flags: "SameSite=Lax;Secure",
      ignore_referrer: true,
      send_page_view: false,
    });
  }
  const page = { page_location: url, page_title: title, page_referrer: "" };
  gtag("set", page);
  if (!activeId) {
    window[`ga-disable-${id}`] = false;
    gtag("consent", "update", { analytics_storage: "granted" });
    if (!configured) gtag("config", id, { send_page_view: false });
    configured = true;
    activeId = id;
  }
  pageLocation = url;
  gtag("event", "page_view", { ...page, send_to: id });
}

export function track(event: "demo_complete" | "license_interest") {
  if (!activeId || readChoice() !== "allowed") return;
  window.gtag?.("event", event, { send_to: activeId });
}
