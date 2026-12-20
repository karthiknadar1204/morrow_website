import { expect, test } from "@playwright/test";
import { readdirSync } from "node:fs";
import { paths } from "../src/lib/pages";

test("Bing ownership and IndexNow proof match the public deployment", async ({
  page,
  request,
}) => {
  const keys = readdirSync("public").filter((file) =>
    /^[a-f0-9]{32}\.txt$/.test(file),
  );
  expect(keys).toHaveLength(1);
  const proof = await request.get("/" + keys[0], { maxRedirects: 0 });
  expect(proof.status()).toBe(200);
  expect(proof.headers()["content-type"]).toContain("text/plain");
  expect(await proof.text()).toBe(keys[0].slice(0, -4));

  await page.goto("/");
  const tag = page.locator('meta[name="msvalidate.01"]');
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.SITE_URL === "https://meetmorrow.space"
  ) {
    await expect(tag).toHaveAttribute("content", /^[A-F0-9]{32}$/);
  } else if (process.env.VERCEL_ENV === "preview" || !process.env.SITE_URL) {
    await expect(tag).toHaveCount(0);
  }
  await expect(page.getByRole("img", { name: /monthly calendar/ })).toHaveCount(
    1,
  );
});

test("public descriptions fit the Bing inspection range", async ({ page }) => {
  for (const path of paths) {
    await page.goto("/" + path);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /^.{25,160}$/u,
    );
  }
});
