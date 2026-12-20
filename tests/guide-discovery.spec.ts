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
