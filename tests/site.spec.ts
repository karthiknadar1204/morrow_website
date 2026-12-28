import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { readdirSync } from "node:fs";
import { paths } from "../src/lib/pages";

const publicRoutes = paths.map((key) => "/" + key);
const meetpawCheckout =
  "https://test.checkout.dodopayments.com/buy/pdt_0NscQ4OA1MLmPBb45MYKV?quantity=1";

test("visitor can preview, browse and join without a calendar or a real call", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Calendar").click();
  await button("Next month").click();
  await expect(page.getByText("July 2025", { exact: true })).toBeVisible();
  await button("Previous month").click();
  await button("June 2025 day 18").click();
  await button("10:00 AM Design sync").click();
  await button("Join meeting").click();
  await expect(page.getByText("Preview complete")).toBeVisible();
  await button("Back to calendar").click();
  await button("Saved links").click();
  await button("Team check-in").click();
  await expect(page.getByText("3:30 PM – 4:00 PM")).toBeVisible();
  await button("Preview preferences").click();
  await page.getByRole("button", { name: /Hide menu bar title/ }).click();
  await button("Done").click();
  await expect(
    button("Meeting in 8m, toggle Morrow preview"),
  ).not.toContainText("Design sync");
  await button("Pin preview").click();
  await expect(button("Unpin preview")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(button("Unpin preview")).toBeVisible();
  await button("Unpin preview").click();
  await page.keyboard.press("Escape");
  await button("Open Morrow").click();
  await button("Meetings").click();
  await button("Details").click();
  await expect(
    page.getByText("Sample meeting.", { exact: false }),
  ).toBeVisible();
  expect(page.context().pages()).toHaveLength(1);
  expect(errors).toEqual([]);
});

test("tour responds to reduced motion, keyboard navigation and Escape", async ({
  page,
}) => {
  await page.goto("/");
  const launch = page.getByRole("button", { name: "See it in action" });
  await launch.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Play", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Next step" }).press("Enter");
  await expect(dialog.getByText("June 2025", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Next step" }).click();
  await expect(dialog.getByText("Keep your regular rooms close")).toBeVisible();
  await dialog.getByRole("button", { name: "Previous step" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(launch).toBeFocused();
});

test("a new tour opens on Meetings even if preferences were left open", async ({
  page,
}) => {
  await page.goto("/");
  const launch = page.getByRole("button", { name: "See it in action" });
  const dialog = page.getByRole("dialog");
  const preferences = dialog.getByRole("button", {
    name: "Preview preferences",
  });
  await launch.click();
  await preferences.click();
  await expect(preferences).toHaveAttribute("aria-pressed", "true");
  await dialog.getByRole("button", { name: "Close tour" }).click();
  await launch.click();
  await expect(preferences).toHaveAttribute("aria-pressed", "false");
  await expect(
    dialog.getByRole("button", { name: "Meetings", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("pricing exposes the Meetpaw sandbox checkout only", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByText("Test checkout only. No public download."),
  ).toBeVisible();
  await page.getByRole("link", { name: /View license \$/ }).click();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(page.locator("#pricing")).toContainText("Test mode");
  await expect(page.locator("#pricing")).toContainText("$9.00");
  await expect(
    page.getByRole("link", { name: "Open test checkout" }),
  ).toHaveAttribute("href", meetpawCheckout);
  await page.getByText("Can I use my license on two Macs?").click();
  await expect(page.getByText(/Yes. Activate the same key/)).toBeVisible();
  await page.getByRole("link", { name: "How activation works" }).click();
  await expect(
    page.getByText(/“Morrow — Sandbox License” from Meetpaw/),
  ).toBeVisible();
  await expect(
    page.getByText("Activate this Mac", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/we activated a \$9\.00 test key/)).toBeVisible();
});

test("the private preview exposes no installer, update feed or live purchase", async ({
  page,
  request,
}) => {
  const artifact = /\.(dmg|pkg|zip|app|exe|ipa)(?:$|[?#])|appcast\.xml/i;
  expect(
    readdirSync("public", { recursive: true, withFileTypes: true }).filter(
      (file) => artifact.test(file.name),
    ),
  ).toEqual([]);
  for (const route of publicRoutes) {
    await page.goto(route);
    await expect(page.locator("a[download]")).toHaveCount(0);
    const urls = await page
      .locator("a[href]")
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).href),
      );
    for (const href of urls) {
      const url = new URL(href);
      expect(url.pathname).not.toMatch(artifact);
      if (/(^|\.)dodopayments\.com$/.test(url.hostname))
        expect(url.href).toBe(meetpawCheckout);
    }
    const schema = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(schema.join("\n")).not.toMatch(
      /"downloadUrl"|"installUrl"|"offers"/,
    );
  }
  for (const route of ["/download", "/updates/morrow/appcast.xml"])
    expect((await request.get(route, { maxRedirects: 0 })).status()).toBe(404);
});

test("Morrow’s Mac guide links the native calendar to test pricing", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "How to use Morrow for Mac" }).click();
  await expect(page).toHaveURL(/\/morrow$/);
  await expect(page.getByRole("img", { name: /Calendar tab/ })).toBeVisible();
  await expect(
    page.getByText("Schedule a Google Meet with guests"),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "View pricing and test checkout" })
    .click();
  await expect(page).toHaveURL(/\/#pricing$/);
  await expect(page.locator("#pricing")).toContainText("$9.00");
});

test("Google access, data retention and support are public before connection", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const access = page.locator(".googleAccess");
  await expect(access).toContainText("calendars you own");
  await expect(access).toContainText("unverified app warning");
  await access.getByRole("link", { name: "Privacy policy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  const markdown = await (await request.get("/privacy.md")).text();
  for (const [section, disclosures] of [
    [
      "google-data-sharing",
      ["Google Calendar receives", "Guests and people with access"],
    ],
    [
      "google-data-protection",
      [
        "HTTPS with TLS",
        "macOS Keychain",
        "device-only",
        "local calendar database files",
      ],
    ],
    ["google-limited-use", ["AI providers", "raw, aggregated or derived"]],
    ["google-data-retention", ["Sync stops", "until you remove them"]],
  ] as const) {
    const disclosure = page.locator(`main section#${section}`);
    await expect(disclosure).toBeVisible();
    for (const text of disclosures) {
      await expect(disclosure).toContainText(text);
      expect(markdown).toContain(text);
    }
  }
  await expect(page.getByText(/Limited Use requirements/)).toBeVisible();
  await expect(page.getByText(/Revoke at Google and disconnect/)).toBeVisible();
  await expect(
    page.getByText(
      /release builds use Morrow and development builds use Clove\/Morrow/,
    ),
  ).toBeVisible();
  const policy =
    "https://developers.google.com/terms/api-services-user-data-policy";
  await expect(
    page.getByRole("link", { name: "Google API Services User Data Policy" }),
  ).toHaveAttribute("href", policy);
  expect(markdown).toContain(policy);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Morrow support" })
    .click();
  await expect(
    page.getByText(/Calendar and Meet are still unverified/),
  ).toBeVisible();
  const email = process.env.SUPPORT_EMAIL?.trim();
  const contact = page.locator('a[href^="mailto:"]');
  if (email) {
    await expect(contact).toHaveAttribute("href", "mailto:" + email);
    expect(await (await request.get("/support.md")).text()).toContain(email);
  } else {
    await expect(contact).toHaveCount(0);
    await expect(page.getByText(/reply to your invitation/)).toBeVisible();
  }
});

test("Markdown respects Accept weights and never overwrites HTML", async ({
  request,
}) => {
  for (const [accept, format] of [
    ["text/markdown;q=0,text/html;q=1", "html"],
    ["text/html;q=0.1,text/markdown;q=1", "markdown"],
    ["text/markdown,text/html", "html"],
    ["text/markdown;q=0", "html"],
    ["text/markdown, */*;q=0.5", "markdown"],
    ["*/*", "html"],
  ]) {
    const response = await request.get("/morrow", {
      headers: { Accept: accept },
    });
    const headers = response.headers();
    expect(headers["content-type"]).toContain("text/" + format);
    if (format === "markdown") {
      expect(headers["vary"]).toContain("Accept");
      expect(headers["cache-control"]).toContain("no-store");
      expect(headers["x-robots-tag"]).toContain("noindex");
    } else {
      expect(headers["x-robots-tag"]).toBeUndefined();
    }
  }
  const alias = await request.get("/morrow", {
    headers: { Host: "morrow-website-weld.vercel.app" },
  });
  expect(alias.headers()["x-robots-tag"]).toContain("noindex");
});

test("all public pages expose paired Markdown but private paths stay unavailable", async ({
  request,
}) => {
  const index = await request.get("/llms.txt");
  const expanded = await (await request.get("/llms-full.txt")).text();
  expect(expanded).not.toMatch(/limited to (approved|invited) testers/);
  expect(expanded).toContain("The Mac download is private.");
  const links = await index.text();
  for (const name of paths) {
    const route = "/" + name;
    const url = "/" + (name || "index") + ".md";
    expect(links).toContain(url);
    const html = await request.get(route);
    expect(html.status()).toBe(200);
    expect(await html.text()).toContain('type="text/markdown"');
    const plain = await request.get(url);
    expect(plain.headers()["x-robots-tag"]).toContain("noindex");
    expect(plain.headers()["content-type"]).toContain("text/markdown");
    const text = await plain.text();
    expect(Number(plain.headers()["x-markdown-tokens"])).toEqual(
      Math.ceil(text.length / 4),
    );
    expect(expanded).toContain(text.trim());
    expect(
      await (
        await request.get(route, { headers: { Accept: "text/markdown" } })
      ).text(),
    ).toBe(text);
    const contact = process.env.SUPPORT_EMAIL?.trim();
    const copy =
      name === "support" && contact ? text.replace(contact, "") : text;
    expect(copy).not.toMatch(
      /dodo_(?:test|live)_|pdt_|bus_|@gmail\.com|\${product/,
    );
  }
  for (const path of [
    "/key.md",
    "/admin",
    "/.env",
    "/api/license",
    "/missing.md",
  ])
    expect((await request.get(path)).status()).toBe(404);
});

for (const width of [320, 390, 768, 920, 1024, 1440]) {
  test(
    "fits " + width + "px including tour and all guides",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      for (const path of publicRoutes) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (path !== "/") continue;
        if (width === 390 || width === 920 || width === 1440) {
          await page.screenshot({
            path: test.info().outputPath("landing-" + width + ".png"),
          });
        }
        if (width <= 720) {
          const menu = page.getByLabel("Navigation menu");
          await menu.click();
          await page
            .getByRole("navigation", { name: "Mobile" })
            .getByText("FAQ")
            .click();
          await expect(page).toHaveURL(/#faq$/);
          await page.goto("/");
        }
        await page.getByRole("button", { name: "See it in action" }).click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        expect(
          await dialog.evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1);
        await dialog.getByRole("button", { name: "Close tour" }).click();
      }
    },
  );
}
test("accessibility audit of public landing page and guide", async ({
  page,
}) => {
  for (const route of publicRoutes) {
    await page.goto(route);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
      [],
    );
  }
});

test("normal motion plays the tour to completion without opening external pages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("button", { name: "See it in action" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Replay" })).toBeVisible({
    timeout: 22500,
  });
  await expect(dialog.getByText("Keep your regular rooms close")).toBeVisible();
  await dialog.getByRole("button", { name: "Close tour" }).click();
  await expect(page).toHaveURL(/3410\/$/);
});

test("indexing is restricted to configured public domains and approved routes", async ({
  page,
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const guide of paths) {
    await page.goto("/" + guide);
    const preview =
      process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
    const origin =
      !preview && process.env.SITE_URL
        ? new URL(process.env.SITE_URL).origin
        : "";
    if (origin) {
      await expect(page.locator("meta[name=robots]")).toHaveAttribute(
        "content",
        "index, follow",
      );
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        guide ? new URL("/" + guide, origin).href : new URL(origin).origin,
      );
      expect(sitemap).toContain(
        "<loc>" + new URL("/" + guide, origin).href + "</loc>",
      );
      expect(robots).toContain("Sitemap: " + origin + "/sitemap.xml");
    } else {
      await expect(page.locator("link[rel=canonical]")).toHaveCount(0);
      await expect(page.locator("meta[name=robots]")).toHaveAttribute(
        "content",
        /noindex/,
      );
      expect(robots).toContain("Disallow: /");
      expect(sitemap).not.toContain("<loc>");
    }
  }
  expect(sitemap).not.toMatch(/\.md|checkout|\/api|mailto/);
  const schema = await (await request.get("/")).text();
  expect(schema).toContain('"@type":"SoftwareApplication"');
});

test("a visitor can fix the browser account, check the host and reach the sample without checkout", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Meet opening the wrong account?" })
    .click();
  await expect(page).toHaveURL(/\/google-meet-wrong-account$/);
  await expect(page.locator("#default-profile")).toContainText(
    "Load browsers and Chrome profiles",
  );
  await expect(page.locator("#one-room")).toContainText("/abc-defg-hij");
  await page
    .getByRole("link", {
      name: "Choose the host when scheduling a Google Meet",
    })
    .click();
  await expect(page.locator("#invite-guests")).toBeInViewport();
  await page
    .getByRole("link", { name: "Compare Morrow and MeetingBar for Mac" })
    .click();
  const table = page.getByRole("table");
  await expect(table).toContainText("Free on the Mac App Store");
  await expect(table).toContainText("Private preview");
  await expect(page.locator("#price")).toContainText("no public license");
  await page
    .getByRole("link", { name: "Try Morrow’s sample meetings" })
    .click();
  await expect(
    page.getByRole("group", { name: /Interactive Morrow preview/ }),
  ).toBeVisible();
  expect(page.context().pages()).toHaveLength(1);
});

test("guide steps, comparisons and sources survive both Markdown paths", async ({
  page,
  request,
}) => {
  for (const route of [
    "/google-meet-wrong-account",
    "/morrow-vs-meetingbar",
    "/morrow",
    "/support",
  ]) {
    await page.goto(route);
    const copy = await (await request.get(route + ".md")).text();
    const negotiated = await request.get(route, {
      headers: { Accept: "text/markdown" },
    });
    expect(await negotiated.text()).toBe(copy);
    for (const text of await page
      .locator('main section :is(h2,p,li,td,th,a[href^="mailto:"])')
      .allTextContents())
      expect(copy).toContain(text);
    for (const href of await page
      .locator(".guideLinks a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")!)))
      expect(copy).toContain(href);
    expect(copy).not.toContain("undefined");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[type="text/markdown"]')).toHaveAttribute(
      "href",
      new RegExp(route + "\\.md$"),
    );
    expect(
      (
        await request.get(route, {
          headers: { Host: "morrow-website-weld.vercel.app" },
        })
      ).headers()["x-robots-tag"],
    ).toContain("noindex");
  }
});

test("a direct link opens its specific FAQ answer", async ({ page }) => {
  await page.goto("/#two-macs");
  await expect(page.locator("#two-macs")).toBeVisible();
  await expect(page.locator("#two-macs")).toBeInViewport();
  await expect(
    page.getByRole("link", { name: /Link to this answer.*two Macs/ }),
  ).toHaveAttribute("href", "#two-macs");
});
