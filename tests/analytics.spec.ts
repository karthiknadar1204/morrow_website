import { expect, test, type Page } from "@playwright/test";
import { reportDiscovery } from "../src/lib/analytics";
import { acquisitionSource, reportedSource } from "../src/lib/discovery";

const analyticsHost =
  /(^|\.)(googletagmanager|google-analytics|doubleclick)\.(com|net)$/;

async function analyticsCookies(page: Page) {
  return (await page.context().cookies()).filter(({ name }) =>
    /^_ga($|_)/.test(name),
  );
}

test("only known referral hosts and unambiguous landing tags identify an assistant", () => {
  for (const [host, tag, source] of [
    ["www.chatgpt.com", "ChatGPT", "chatgpt.com"],
    ["chat.openai.com", "chat.openai.com", "chatgpt.com"],
    ["perplexity.ai", "perplexityai", "perplexity.ai"],
    ["claude.ai", "claude", "claude.ai"],
    ["gemini.google.com", "gemini", "gemini.google.com"],
    ["copilot.microsoft.com", "copilot", "copilot.microsoft.com"],
  ]) {
    const landing = `https://meetmorrow.space/?utm_source=${tag}&utm_campaign=probe#secret`;
    const expected = { campaign_source: source, campaign_medium: "referral" };
    expect(acquisitionSource("", landing)).toEqual(expected);
    expect(acquisitionSource(`https://${host}/secret?token=probe`, "")).toEqual(
      expected,
    );
  }
  const tagged = "https://meetmorrow.space/?utm_source=chatgpt.com";
  expect(
    acquisitionSource("https://www.google.com/search?q=probe", tagged),
  ).toEqual({
    campaign_source: "google",
    campaign_medium: "organic",
  });
  for (const referrer of [
    "https://meetmorrow.space/morrow",
    "https://chatgpt.com.example.org/",
    "https://chatgpt.com@example.org/",
    "https://example.org@chatgpt.com/",
    "https://chatgpt.com:3000/",
    "javascript:alert('chatgpt.com')",
    "not a URL",
  ])
    expect(acquisitionSource(referrer, tagged)).toEqual({});
  for (const suffix of [
    ".example.org",
    "%0A",
    "/private",
    "&utm_source=claude.ai",
    "%40example.com",
  ]) {
    expect(acquisitionSource("", tagged + suffix)).toEqual({});
  }
  expect(acquisitionSource("", "invalid")).toEqual({});
  expect(
    acquisitionSource("", "javascript:bad?utm_source=chatgpt.com"),
  ).toEqual({});
  expect(
    acquisitionSource("", "https://meetmorrow.space?utm_source=www.chatgpt"),
  ).toEqual({});
});

test("publisher referrals retain only recognized names and take priority over tags", () => {
  const tagged = "https://meetmorrow.space/?utm_source=launchfree.io";
  const referral = (name: string) => ({
    campaign_source: name,
    campaign_medium: "referral",
  });
  expect(acquisitionSource("", tagged)).toEqual(referral("launchfree.io"));
  expect(
    acquisitionSource(
      "https://www.macstories.net/reviews/private?subscriber=probe",
      tagged,
    ),
  ).toEqual(referral("macstories.net"));
  expect(
    acquisitionSource(
      "https://launchfree.io/listings/morrow",
      "https://meetmorrow.space/?utm_source=chatgpt",
    ),
  ).toEqual(referral("launchfree.io"));
  expect(
    acquisitionSource("https://macstories.net.evil.example/", tagged),
  ).toEqual({});
  expect(acquisitionSource("", tagged + "@example.org")).toEqual({});
  expect(acquisitionSource("", tagged + "&utm_source=claude")).toEqual({});
});

test("discovery uses a closed vocabulary and requires active measurement", () => {
  for (const [answer, category] of [
    ["Chat GPT suggested it", "chatgpt"],
    ["claude.ai", "claude"],
    ["Google Gemini", "gemini"],
    ["gemini.google.com", "gemini"],
    ["PerplexityAI", "perplexity"],
    ["Bing Copilot", "copilot"],
    ["Google search", "google"],
    ["LaunchFree.io", "directory"],
    ["MacStories", "publication"],
    ["Reddit and Product Hunt", "multiple"],
    ["Bing.com", "bing"],
    ["r/macapps on Reddit", "reddit"],
    ["YouTube", "youtube"],
    ["Twitter", "social"],
    ["A coworker", "word_of_mouth"],
    ["Read about it on a blog", "other"],
    ["<script>prompt()</script> name@chatgpt.com", "other"],
    ["name@chatgpt.com", "other"],
    ["Google Calendar", "other"],
    ["ChatGPT then Google search", "multiple"],
    ["Not from ChatGPT", "unsure"],
    ["I don’t remember", "unsure"],
  ]) {
    expect(reportedSource(answer)).toBe(category);
    expect(reportDiscovery(answer)).toBe(false);
  }
  expect(reportedSource("   ")).toBeNull();
});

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
  await expect(
    page.getByRole("group", { name: "Optional feedback" }),
  ).toHaveCount(0);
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
  const site = "https://meetmorrow.space";

  test("a missing choice clears stale analytics cookies and keeps footer links accessible", async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 320, height: 566 });
    await context.addCookies(
      ["_ga", "_ga_8FBXJL12QL", "unrelated"].map((name) => ({
        url: site,
        name,
        value: "stale",
        secure: true,
      })),
    );
    const requests: string[] = [];
    page.on("request", (request) => {
      if (analyticsHost.test(new URL(request.url()).hostname))
        requests.push(request.url());
    });
    await page.goto(site + "/privacy#google-data-sharing");
    const banner = page.getByRole("region", { name: "Website analytics" });
    const settings = page.getByRole("button", { name: "Analytics settings" });
    await expect(banner).toBeVisible();
    await expect.poll(() => analyticsCookies(page)).toEqual([]);
    expect((await context.cookies()).map(({ name }) => name)).toContain(
      "unrelated",
    );
    await page.getByRole("link", { name: "Morrow support" }).focus();
    for (const name of [
      "Morrow home",
      "License guide",
      "Support",
      "Privacy",
      "Terms",
      "Analytics settings",
    ]) {
      await page.keyboard.press("Tab");
      const focused = page.locator(":focus");
      await expect(focused).toHaveAccessibleName(name);
      await expect(focused).toBeInViewport();
      expect(
        await focused.evaluate((link) => {
          const rect = link.getBoundingClientRect();
          return link.contains(
            document.elementFromPoint(
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
            ),
          );
        }),
      ).toBe(true);
    }
    await page.keyboard.press("Enter");
    await expect(banner).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(banner).toBeHidden();
    await expect(settings).toBeFocused();
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    await page.keyboard.press("Enter");
    await banner.getByRole("button", { name: "Decline" }).click();
    await page.reload();
    await expect(settings).toBeVisible();
    await expect(banner).toBeHidden();
    expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
      "morrow.analytics": "declined",
    });
    expect(requests).toEqual([]);
  });

  async function observeAnalytics(page: Page) {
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
    return { requests, hits, count };
  }

  test("production GA4 honors consent, reports only public paths and stops after withdrawal", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const { requests, hits, count } = await observeAnalytics(page);
    const settings = page.getByRole("button", { name: "Analytics settings" });
    const panel = page.getByRole("region", { name: "Website analytics" });
    const decline = panel.getByRole("button", { name: "Decline" });
    const join = page.getByRole("button", { name: "Join meeting" });

    await page.goto(site + "/?q=morrow-probe#sample-probe", {
      referer: "https://example.org/referrer-probe",
    });
    await expect(panel).toBeVisible();
    await join.click();
    const feedback = page.getByRole("group", { name: "Optional feedback" });
    await expect(feedback).toHaveCount(0);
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
    await feedback.getByRole("button", { name: "Skip" }).click();
    await expect(feedback).toHaveCount(0);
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
    expect(count("discovery_response")).toBe(0);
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
    await expect(feedback).toHaveCount(0);
    expect(requests).toHaveLength(total);
    expect(await analyticsCookies(page)).toEqual([]);
  });

  test("production demo sends only the optional source category and drops the answer on withdrawal", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const { requests, hits, count } = await observeAnalytics(page);
    const feedback = page.getByRole("group", { name: "Optional feedback" });
    const panel = page.getByRole("region", { name: "Website analytics" });
    await page.goto(
      site + "/?utm_source=unlisted-probe&utm_campaign=campaign-probe",
    );
    await panel.getByRole("button", { name: "Allow" }).click();
    await expect.poll(() => count("page_view"), { timeout: 15000 }).toBe(1);
    await expect(feedback).toHaveCount(0);
    await page.getByRole("button", { name: "Join meeting" }).click();
    const field = feedback.getByRole("textbox", {
      name: "How did you first hear about us?",
    });
    await field.fill("discovery-probe <b>sample</b> qa@example.invalid");
    await feedback.getByRole("button", { name: "Send answer" }).click();
    await expect(page.getByText("Thanks for your feedback.")).toBeVisible();
    await expect(field).toHaveCount(0);
    await expect
      .poll(() => count("discovery_response"), { timeout: 12000 })
      .toBe(1);
    expect(count("demo_complete")).toBe(1);
    expect(count("purchase")).toBe(0);
    const response = hits.find(
      (row) => row.get("en") === "discovery_response",
    )!;
    expect(response.get("ep.reported_source")).toBe("other");
    expect(response.get("tid")).toBe("G-8FBXJL12QL");
    expect(response.get("dl")).toBe(site + "/");
    expect(
      response.get("_dbg") === "1" || response.get("ep.debug_mode") === "true",
    ).toBe(true);
    const records = await page.evaluate(() =>
      JSON.stringify([
        window.dataLayer?.filter((item) => item[0] === "event"),
        localStorage,
        sessionStorage,
        location.href,
      ]),
    );
    expect(requests.join(" ")).not.toMatch(
      /unlisted-probe|campaign-probe|discovery-probe|example\.invalid/,
    );
    expect(records).not.toMatch(/discovery-probe|example\.invalid/);
    await page.getByRole("button", { name: "Analytics settings" }).click();
    await panel.getByRole("button", { name: "Decline" }).click();
    await expect(feedback).toHaveCount(0);
    await expect.poll(() => analyticsCookies(page)).toEqual([]);
    expect(count("discovery_response")).toBe(1);
  });
}
