import { expect, test, type Page } from "@playwright/test";

const analyticsHost =
  /(^|\.)(googletagmanager|google-analytics|doubleclick)\.(com|net)$/;

async function analyticsCookies(page: Page) {
  return (await page.context().cookies()).filter(({ name }) =>
    /^_ga($|_)/.test(name),
  );
}

test("local visitors can use the demo and pricing without Google Analytics", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (analyticsHost.test(new URL(request.url()).hostname))
      requests.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Join meeting" }).click();
  await expect(
    page.getByRole("button", { name: "Preview complete" }),
  ).toBeDisabled();
  await page.getByRole("link", { name: /View license \$/ }).click();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(
    page.getByRole("button", { name: "Analytics settings" }),
  ).toHaveCount(0);
  expect(await analyticsCookies(page)).toEqual([]);
  expect(requests).toEqual([]);
});

test("optional website analytics disclosures match both Markdown responses", async ({
  page,
  request,
}) => {
  await page.goto("/privacy#website-analytics");
  const disclosure = page.locator("#website-analytics p");
  await expect(disclosure).toContainText("Google Analytics");
  await expect(disclosure).toContainText("Analytics settings");
  const text = await disclosure.innerText();
  const alias = await request.get("/privacy.md");
  const negotiated = await request.get("/privacy", {
    headers: { Accept: "text/markdown" },
  });
  expect(await alias.text()).toContain(text);
  expect(await negotiated.text()).toContain(text);
});

if (process.env.MORROW_VERIFY_GA === "1") {
  test("production GA4 honors consent, reports only public paths and stops after withdrawal", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const site = "https://meetmorrow.space";
    const requests: string[] = [];
    const hits: URLSearchParams[] = [];
    await page.addInitScript({
      content: `window.dataLayer = window.dataLayer || [];
        window.gtag = function (command, name, params) {
          if (command === 'config' || command === 'event')
            arguments[2] = { ...params, debug_mode: true };
          window.dataLayer.push(arguments);
        };`,
    });
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (!analyticsHost.test(url.hostname)) return;
      requests.push(request.url() + " " + (request.postData() ?? ""));
      if (!url.pathname.endsWith("/collect")) return;
      for (const row of (request.postData() ?? "").split(/\r?\n/)) {
        const params = new URLSearchParams(url.search);
        for (const [key, value] of new URLSearchParams(row)) {
          params.set(key, value);
        }
        hits.push(params);
      }
    });
    const count = (name: string) =>
      hits.filter((hit) => hit.get("en") === name).length;
    const settings = page.getByRole("button", { name: "Analytics settings" });
    const panel = page.getByRole("region", { name: "Website analytics" });
    const decline = panel.getByRole("button", { name: "Decline" });
    const join = page.getByRole("button", { name: "Join meeting" });

    await page.goto(site + "/?q=morrow-probe#sample-probe", {
      referer: "https://example.org/referrer-probe",
    });
    await expect(panel).toBeVisible();
    await join.click();
    await decline.click();
    await page.reload();
    await expect(settings).toBeVisible();
    await expect(panel).toBeHidden();
    expect(requests).toEqual([]);
    expect(await analyticsCookies(page)).toEqual([]);

    await settings.click();
    await panel.getByRole("button", { name: "Allow" }).click();
    await expect.poll(() => count("page_view"), { timeout: 15000 }).toBe(1);
    const isDebug = (hit: URLSearchParams) =>
      hit.get("_dbg") === "1" || hit.get("ep.debug_mode") === "true";
    expect(isDebug(hits[0])).toBe(true);
    expect((await analyticsCookies(page)).length).toBeGreaterThan(0);
    await join.click();
    await expect(
      page.getByRole("button", { name: "Preview complete" }),
    ).toBeDisabled();
    await page.getByRole("button", { name: "Meetings", exact: true }).click();
    await page.getByRole("button", { name: "Details", exact: true }).click();
    await join.click();
    await page.getByRole("link", { name: /View license \$/ }).click();
    await expect(page).toHaveURL(/#pricing$/);
    await page
      .getByRole("navigation", { name: "Footer" })
      .getByRole("link", { name: "Support" })
      .click();
    await expect(page).toHaveURL(site + "/support");
    await expect.poll(() => count("page_view"), { timeout: 10000 }).toBe(2);
    await expect.poll(() => count("demo_complete"), { timeout: 12000 }).toBe(2);
    expect(count("license_interest")).toBe(1);
    expect(count("purchase")).toBe(0);
    expect(
      hits
        .filter((hit) => hit.get("en") === "page_view")
        .map((hit) => hit.get("dl")),
    ).toEqual([site + "/", site + "/support"]);
    for (const hit of hits) {
      expect(hit.get("dr")).toBeFalsy();
      expect(hit.get("tid")).toBe("G-8FBXJL12QL");
      expect(isDebug(hit)).toBe(true);
    }
    expect(requests.join(" ")).not.toMatch(
      /morrow-probe|sample-probe|referrer-probe|dodopayments|pdt_/,
    );

    await settings.click();
    await decline.click();
    await expect.poll(() => analyticsCookies(page)).toEqual([]);
    const total = requests.length;
    await page.goto(site);
    await expect(settings).toBeVisible();
    await expect(panel).toBeHidden();
    await join.click();
    expect(requests).toHaveLength(total);
    expect(await analyticsCookies(page)).toEqual([]);
  });
}
