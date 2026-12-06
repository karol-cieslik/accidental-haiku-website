import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = resolve("."), shots = process.env.HAIKU_SCREENSHOTS;
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const file = resolve(
    root,
    "." + path + (path.endsWith("/") ? "index.html" : ""),
  );
  if (!file.startsWith(root + sep)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(file);
    res.setHeader(
      "Content-Type",
      ({
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript",
        ".json": "application/json",
      })[extname(file)] ?? "text/plain",
    );
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  async function capture(name) {
    if (shots) {
      await mkdir(shots, { recursive: true });
      await page.screenshot({ path: resolve(shots, name + ".png") });
    }
  }
  await page.goto(origin);
  await page.locator("h1").waitFor();
  await capture("homepage");
  await page.keyboard.press("Tab");
  assert.equal(
    await page.locator(".skip").evaluate((e) => e === document.activeElement),
    true,
  );
  await page.getByRole("link", { name: "Read the collection" }).click();
  const cards = page.locator(".poem-card");
  await cards.first().waitFor();
  assert.equal(await cards.count(), 10);
  await capture("gallery");
  await page.locator("#search").fill("Melville");
  assert.equal(await cards.count(), 4);
  await page.locator("#search").fill("unmatched");
  await page.getByText("No matching discoveries.").waitFor();
  await page.goto(origin + "/gallery/#the-red-tide");
  await page.locator("#the-red-tide").waitFor();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(origin);
  await capture("mobile-home");
  assert.ok(
    await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth
    ),
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(origin + "/gallery/");
  await cards.first().waitFor();
  await capture("mobile-dark-gallery");
  assert.ok(
    await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth
    ),
  );
  await page.route(
    "**/approved.json",
    (r) => r.fulfill({ contentType: "application/json", body: "[]" }),
  );
  await page.reload();
  await page.getByText("The collection is being prepared.").waitFor();
  await page.unroute("**/approved.json");
  await page.route(
    "**/approved.json",
    (r) => r.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.reload();
  await page.getByText("The collection is temporarily unavailable.").waitFor();
  console.log(
    "Website desktop, mobile, dark, keyboard, search, permalinks, empty and error states passed.",
  );
} finally {
  await browser.close();
  server.close();
}
