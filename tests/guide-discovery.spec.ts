import { expect, test } from "@playwright/test";
import { paths } from "../src/lib/pages";
import { siteOrigin } from "../src/lib/product";

const sync = "/google-calendar-apple-calendar-mac";
const widget = "/google-calendar-mac-widget";
const articles = [
  sync,
  widget,
  "/morrow",
  "/mac-meeting-reminders",
  "/google-meet-wrong-account",
  "/morrow-vs-meetingbar",
];

test("the public demo identifies the app, alert limitations and planned price in both formats", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const schema = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  expect(schema.alternateName).toBe("Morrow for Mac");
  if (siteOrigin) {
    expect(schema.screenshot).toBe(siteOrigin + "/calendar.png");
    expect(schema.softwareHelp.url).toBe(siteOrigin + "/support");
  }
  expect(schema.description).toContain("private preview");
  expect(schema.offers).toBeUndefined();
  const plain = await (await request.get("/index.md")).text();
  expect(plain).toContain(schema.description);
  expect(plain).toContain("$9.00 USD, one time in test mode");
  await page
    .getByRole("link", { name: "Full-screen meeting reminders" })
    .click();
  await expect(page).toHaveURL("/mac-meeting-reminders");
  const markdown = await (
    await request.get("/mac-meeting-reminders.md")
  ).text();
  for (const section of await page.locator("main section").all()) {
    for (const line of await section.locator("h2, p, li").allTextContents())
      expect(markdown).toContain(line);
  }
  await expect(page.locator("#availability")).toContainText(
    "cannot trigger a Mac notification",
  );
  await page
    .getByRole("link", { name: "Turn automatic opening on or off" })
    .click();
  await expect(page.locator("#automatic-opening")).toBeInViewport();
});

for (const [route, related] of [
  [sync, widget],
  [widget, sync],
]) {
  test(`the homepage leads to ${route} and its related guide`, async ({
    page,
  }) => {
    await page.goto("/");
    for (const target of [route, related]) {
      const link = page.locator(`main a[href="${target}"]`).first();
      await expect(link).toHaveAccessibleName(
        target === widget ? /widget/i : /sync|Apple Calendar/i,
      );
      await link.click();
      await expect(page).toHaveURL(target);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test(`${route} preserves visible instructions and official sources in reader formats`, async ({
    page,
    request,
  }) => {
    await page.goto(route);
    const main = page.getByRole("main");
    const title = await main.locator("h1").innerText();
    const markdown = await (await request.get(route + ".md")).text();
    const full = await (await request.get("/llms-full.txt")).text();
    const entry = full
      .split("\n\n---\n\n")
      .find((part) => part.startsWith("# " + title + "\n"));
    expect(entry).toBeDefined();
    const sources = main.locator('section a[href^="https://"]');
    await expect(
      main.locator('section a[href^="https://support.apple.com/"]').first(),
    ).toBeVisible();
    if (route === sync) {
      await expect(
        main.locator('section a[href^="https://support.google.com/"]').first(),
      ).toBeVisible();
    }
    await expect(page.locator("main > p").first()).toBeVisible();
    await expect(main.locator(".guideSteps li").first()).toBeVisible();
    const content = await page
      .locator("main > p, main section h2, main section h2 + p, .guideSteps li")
      .allInnerTexts();
    for (const source of await sources.all()) {
      await expect(source).toBeVisible();
      content.push(
        `[${(await source.innerText()).trim()}](${await source.getAttribute("href")})`,
      );
    }
    for (const text of content) {
      expect(markdown).toContain(text);
      expect(entry).toContain(text);
    }
  });
}

test("local guide links point to unique, existing fragment targets", async ({
  page,
}) => {
  const destinations = new Map<string, string[]>();
  const links: { from: string; url: URL }[] = [];
  for (const key of paths) {
    const route = "/" + key;
    await page.goto(route);
    destinations.set(
      route,
      await page
        .locator("[id]")
        .evaluateAll((nodes) => nodes.map((node) => node.id)),
    );
    if (!key) continue;
    const origin = new URL(page.url()).origin;
    for (const link of await page.locator('main a[href*="#"]').all()) {
      const url = new URL((await link.getAttribute("href"))!, page.url());
      if (
        ![origin, siteOrigin, "https://meetmorrow.space"].includes(url.origin)
      )
        continue;
      await expect(link).toHaveAccessibleName(/\w+/);
      links.push({ from: route, url });
    }
  }
  expect(links.length).toBeGreaterThan(0);
  for (const { from, url } of links) {
    const id = decodeURIComponent(url.hash.slice(1));
    const matches = destinations
      .get(url.pathname)
      ?.filter((target) => target === id);
    expect(matches, `${from} → ${url.pathname}${url.hash}`).toEqual([id]);
  }
});

test("article metadata matches visible guides only on indexable builds", async ({
  page,
}) => {
  for (const route of articles) {
    await page.goto(route);
    const data = page.locator('script[type="application/ld+json"]');
    if (!siteOrigin) {
      await expect(data).toHaveCount(0);
      continue;
    }
    const url = siteOrigin + route;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      url,
    );
    await expect(data).toHaveCount(1);
    const article = JSON.parse((await data.textContent())!);
    expect(article).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: await page.locator("main h1").innerText(),
      author: { "@type": "Organization", name: "Morrow" },
      mentions: { "@id": siteOrigin + "/#app", name: "Morrow for Mac" },
      isPartOf: { "@id": siteOrigin + "/#website" },
      url,
    });
    expect(article.mainEntityOfPage?.["@id"] ?? article.mainEntityOfPage).toBe(
      url,
    );
    const byline = page.locator(".guideByline");
    await expect(byline).toBeVisible();
    await expect(byline).toContainText(article.author.name);
    await expect(byline.locator("time")).toHaveAttribute(
      "datetime",
      article.dateModified,
    );
    const visibleSources = await page
      .locator('main section a[href^="https://"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(visibleSources.length).toBeGreaterThan(0);
    expect(article.citation).toEqual([...new Set(visibleSources)]);
  }
  for (const route of ["/privacy", "/license", "/support", "/terms"]) {
    await page.goto(route);
    await expect(
      page.locator('script[type="application/ld+json"]'),
    ).toHaveCount(0);
  }
});

test("a visitor can resolve a sample conflict and compare dates without calendar access", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const destination = "/morrow#calendar-conflict";
  await page
    .getByRole("link", { name: "Try a scheduling conflict with two calendars" })
    .click();
  await expect(page).toHaveURL(destination);
  const sample = page.getByRole("figure", { name: "Sample calendar conflict" });
  const summary = sample.getByRole("status");
  const book = (name: string) =>
    sample.getByRole("button", { name, exact: true });
  const invites: string[] = [];
  page.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      new URL(r.url()).host !== new URL(page.url()).host
    )
      invites.push(r.url());
  });
  await expect(sample).toBeVisible();
  await expect(summary).toContainText("15 min overlap");
  await expect(summary).toContainText("19:30–20:00");
  await book("09:45").press("Enter");
  await expect(summary).toContainText("20:15–20:45");
  await expect(summary).toContainText("Guest availability unknown");
  await book("Jul 15").click();
  await expect(book("09:45")).toHaveAttribute("aria-pressed", "true");
  await expect(summary).toContainText("19:15–19:45");
  await book("10:00").click();
  await expect(summary).toContainText("19:30–20:00");
  await book("10:15").click();
  await expect(summary).toContainText("19:45–20:15");
  await book("09:00").click();
  await expect(summary).toContainText("15 min overlap");
  expect(invites).toEqual([]);
  for (const path of ["/index.md", "/morrow-vs-meetingbar.md"]) {
    expect(await (await request.get(path)).text()).toContain(destination);
  }
});

test("the scheduling and recovery instructions remain available without JavaScript", async ({
  browser,
  baseURL,
  request,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    baseURL,
    viewport: { width: 320, height: 780 },
  });
  try {
    await page.goto("/morrow#calendar-conflict");
    const example = page.locator("#calendar-conflict");
    await expect(example).toContainText("09:45, 10:00 and 10:15");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    const content = await (await request.get("/morrow.md")).text();
    for (const el of await example.locator("h2, p, li").all())
      expect(content).toContain(await el.innerText());
    await page
      .getByRole("link", {
        name: "Find a missing Meet link without creating a duplicate",
      })
      .click();
    await expect(page).toHaveURL("/support#missing-meet-link");
    const link = page.locator("#missing-meet-link");
    const support = await (await request.get("/support.md")).text();
    for (const instruction of [
      "Check original request",
      "Check Meet link status",
      "Retry Meet link only",
    ]) {
      await expect(link).toContainText(instruction);
      expect(support).toContain(instruction);
    }
  } finally {
    await page.close();
  }
});
