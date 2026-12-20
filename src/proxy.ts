import { NextRequest, NextResponse } from "next/server";
import { pages, paths } from "./lib/pages";
import type { Section } from "./lib/guides";
import {
  googlePolicy,
  previewSupport,
  siteOrigin,
  supportEmail,
} from "./lib/product";

const link = (path: string) => siteOrigin + "/" + path;
const links = paths
  .map(
    (key) =>
      "- [" +
      pages[key].title +
      "](" +
      link(key) +
      ") · [Markdown](" +
      link((key || "index") + ".md") +
      ") — " +
      pages[key].description,
  )
  .join("\n");

function prefersMarkdown(accept: string | null) {
  if (!accept) return false;
  const weights = new Map<string, number>();
  for (const entry of accept.toLowerCase().split(",")) {
    const [type, ...parameters] = entry.trim().split(/\s*;\s*/);
    const quality = parameters.find((parameter) => parameter.startsWith("q="));
    const weight = quality ? Number(quality.slice(2)) : 1;
    if (weight >= 0 && weight <= 1) {
      weights.set(type, Math.max(weight, weights.get(type) ?? 0));
    }
  }
  const html =
    weights.get("text/html") ??
    weights.get("text/*") ??
    weights.get("*/*") ??
    0;
  return (weights.get("text/markdown") ?? 0) > html;
}

function plain(content: string, canonical?: string) {
  const response = new NextResponse(content + "\n", {
    headers: {
      "Content-Type": canonical
        ? "text/markdown; charset=utf-8"
        : "text/plain; charset=utf-8",
      ...(canonical
        ? { "X-Markdown-Tokens": String(Math.ceil((content.length + 1) / 4)) }
        : {}),
      "X-Robots-Tag": "noindex, follow",
      "Cache-Control": "no-store",
      Vary: "Accept",
    },
  });
  if (canonical) {
    response.headers.set("Content-Location", canonical);
    response.headers.set("Link", "<" + canonical + '>; rel="canonical"');
  }
  return response;
}
function renderSection({ heading, body, steps, links, comparison }: Section) {
  return [
    "## " + heading,
    body,
    steps?.map((step, index) => index + 1 + ". " + step).join("\n"),
    comparison &&
      [
        "| Task | MeetingBar | Morrow |",
        "| --- | --- | --- |",
        ...comparison.map((row) => "| " + row.join(" | ") + " |"),
      ].join("\n"),
    links
      ?.map(
        ([label, href]) =>
          "- [" +
          label +
          "](" +
          (href.startsWith("/") ? siteOrigin + href : href) +
          ")",
      )
      .join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.slice(1);
  const markdown = (key: (typeof paths)[number]) => {
    const page = pages[key];
    return [
      "# " + page.title,
      "Canonical: " + link(key),
      page.description,
      ...page.sections.map(renderSection),
      key === "privacy"
        ? "[Google API Services User Data Policy](" + googlePolicy + ")"
        : "",
      key === "support"
        ? "## Contact the team\n\n" + (supportEmail || previewSupport)
        : "",
      "## More from Morrow\n\n" + links,
    ]
      .filter(Boolean)
      .join("\n\n");
  };
  if (path === "llms.txt")
    return plain(
      "# Morrow\n\n> " +
        pages[""].description +
        "\n\n## Public pages\n\n" +
        links,
    );
  if (path === "llms-full.txt")
    return plain(paths.map(markdown).join("\n\n---\n\n"));
  if (path === "ai.txt")
    return plain(
      "[attribution]\nMorrow — cite the canonical page URL.\n\n[content]\n" +
        link("llms.txt"),
    );
  const requested = prefersMarkdown(request.headers.get("accept"));
  const key = paths.find(
    (k) => path === (k || "index") + ".md" || (requested && path === k),
  );
  if (key !== undefined) return plain(markdown(key), link(key));
  const response = NextResponse.next();
  response.headers.append("Vary", "Accept");
  if (
    request.headers
      .get("host")
      ?.split(":")[0]
      .toLowerCase()
      .endsWith(".vercel.app")
  ) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }
  return response;
}
export const config = {
  matcher: [
    "/",
    "/morrow",
    "/mac-meeting-reminders",
    "/google-calendar-apple-calendar-mac",
    "/google-calendar-mac-widget",
    "/google-meet-wrong-account",
    "/morrow-vs-meetingbar",
    "/support",
    "/privacy",
    "/terms",
    "/license",
    "/index.md",
    "/morrow.md",
    "/mac-meeting-reminders.md",
    "/google-calendar-apple-calendar-mac.md",
    "/google-calendar-mac-widget.md",
    "/google-meet-wrong-account.md",
    "/morrow-vs-meetingbar.md",
    "/support.md",
    "/privacy.md",
    "/terms.md",
    "/license.md",
    "/llms.txt",
    "/llms-full.txt",
    "/ai.txt",
  ],
};
