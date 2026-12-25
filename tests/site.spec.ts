import { test, expect } from "@playwright/test";
test("routes and admin lock", async ({ request }) => {
  for (const path of [
    "/",
    "/explore",
    "/map",
    "/saved",
    "/compare",
    "/insights",

    "/locality/sector-137",
    "/about",
    "/privacy",
    "/disclaimer",
    "/sources",
    "/admin",
    "/api/properties",
  ])
    expect((await request.get(path)).status(), path).toBe(200);
  const legacy = await request.get("/property/demo-0", { maxRedirects: 0 });
  expect(legacy.status()).toBe(308);
  expect(legacy.headers().location).toMatch(/\/rentals$/);
  const payload = await (await request.get("/api/properties")).json();
  expect(
    payload.properties.every(
      (p: { url: string; id: string }) =>
        p.id.startsWith("housing-") &&
        p.url.startsWith("https://housing.com/rent/"),
    ),
  ).toBe(true);
  expect((await request.post("/api/admin")).status()).toBe(403);
  expect((await request.get("/api/properties?bounds=bad")).status()).toBe(400);
});
test("separate demo catalogue", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Demo", exact: true }).click();
  await expect(page.getByText("Demo listing")).toHaveCount(16);
  await page.locator("summary").first().click();
  await expect(page.getByText(/^Deposit/).first()).toBeVisible();
});
test("home and search", async ({ page }) => {
  await page.goto("/");
  await page.screenshot({ path: "test-results/home.png" });
  await page.getByLabel("Location", { exact: true }).fill("Sector 137");
  await page.getByLabel("Budget").selectOption("20000");
  await page.getByRole("button", { name: "Explore Properties" }).click();
  await expect(page.locator("article").first()).toContainText("Sector 137");
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByLabel("Max rent ₹").fill("19000");
  await page.getByLabel("Parking", { exact: true }).check();
  await page.getByText("Apply filters").click();
  await expect(page).toHaveURL(/amenity=Parking/);
});
test("saved and comparison", async ({ page }) => {
  await page.goto("/explore");
  await page.getByText("View details →").first().click();
  const title = await page.locator("article h3").first().innerText();
  await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
  await page.getByRole("button", { name: "Save", exact: true }).first().click();
  await page
    .getByRole("button", { name: "Compare", exact: true })
    .first()
    .click();
  await page.goto("/saved");
  await page.reload();
  await expect(page.locator("article")).toHaveCount(1);
  await page.goto("/compare");
  await expect(page.locator("table")).toContainText(title);
});
test("map markers, popup, area", async ({ page }) => {
  page.on("pageerror", (e) => console.log(e.message));
  await page.goto("/map?demo=1");
  await expect(page.locator(".marker").first()).toBeVisible({ timeout: 12000 });
  await expect(page.locator(".maplibregl-canvas")).toBeVisible();
  await page.getByText("2D", { exact: true }).click();
  await expect(page.getByText("3D", { exact: true })).toBeVisible();
  await page.locator(".marker").first().click();
  await expect(page.locator(".popupList")).toContainText("Housing.com");
  await page.getByText("Search this area").click();
  await expect(page).toHaveURL(/bounds=/);
});
test("pagination, sorting and empty results", async ({ page }) => {
  await page.goto("/explore?page=2");
  await expect(page.locator("article")).toHaveCount(6);
  await page.getByLabel("Sort", { exact: true }).selectOption("Rent ↑");
  await expect(page).toHaveURL(/sort=/);
  const prices = (await page.locator("article strong").allTextContents()).map(
    (t) => Number(t.replace(/\D/g, "")),
  );
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
  await page.goto("/explore?max=10");
  await expect(page.getByText(/No apartments/)).toBeVisible();
});
test("mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  await expect(page).toHaveURL(/saved/);
});

test("recent ads stay separate and can be filtered by city", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Browse recent rental ads" }).click();
  await expect(page).toHaveURL(/rentals/);
  await expect(page.getByText("Demo Listing")).toHaveCount(0);
  for (const city of ["Noida", "Greater Noida"]) {
    await page.getByLabel("Rental city").selectOption(city);
    await page.getByRole("button", { name: "Find rentals" }).click();
    await expect(page).toHaveURL(
      new RegExp("city=" + city.replace(" ", "[+]")),
    );
    const rows = page.locator(".rentalLink");
    if (await rows.count()) {
      await expect(rows.first()).toHaveAttribute(
        "href",
        /^https:\/\/housing\.com\/rent\/\d+-/,
      );
      await expect(rows.first()).toHaveAttribute("rel", "noopener noreferrer");
      expect(
        await page
          .locator(".rentalCard > div > small:first-child")
          .allTextContents(),
      ).toEqual(Array(await rows.count()).fill(city));
    } else await expect(page.getByText(/No recent ads/)).toBeVisible();
  }
});

test("vector map worker loads roads and labels", async ({ page }) => {
  const tiles = page.waitForResponse(
    (r) =>
      r.url().includes("tiles.openfreemap.org") &&
      r.url().includes(".pbf") &&
      r.ok(),
    { timeout: 25000 },
  );
  await page.goto("/map");
  await tiles;
  await expect(page.locator(".marker").first()).toContainText("ad");
  await page.locator(".marker").first().click();
  await expect(page.locator(".popupList a").first()).toHaveAttribute(
    "href",
    /^https:\/\/housing\.com\/rent\//,
  );
  await expect(page.locator('.mapbox[data-rendered="yes"]')).toBeVisible({
    timeout: 20000,
  });
  await page.screenshot({ path: "test-results/vector.png" });
});
test("mobile rental map loads street tiles and opens source links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/rentals");
  if (await page.locator(".rentalLink").count()) {
    await expect(page.locator(".leaflet-tile-loaded").first()).toBeVisible({
      timeout: 15000,
    });
    await page.screenshot({ path: "test-results/street.png" });
    await page.locator(".streetPin").first().click();
    await expect(page.locator(".popupList a").first()).toHaveAttribute(
      "href",
      /^https:\/\/housing\.com\/rent\//,
    );
  }
});
test("unsupported WebGL falls back to an interactive street map", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (name: string, ...args: unknown[]) {
        if (name.startsWith("webgl")) return null;
        return Reflect.apply(get, this, [name, ...args]);
      },
    });
  });
  await page.goto("/map");
  await expect(page.locator(".leaflet-tile-loaded").first()).toBeVisible({
    timeout: 15000,
  });
  await expect(page.locator(".streetPin").first()).toBeVisible();
});

test("area counts open the exact matching city and sector", async ({
  page,
}) => {
  await page.goto("/");
  const links = page.locator("#areas .areaChoice");
  if (!(await links.count())) {
    await expect(page.getByText("No recent ads in either city.")).toBeVisible();
    return;
  }
  const link = links.first();
  const name = await link.locator("span").innerText();
  const count = parseInt(await link.locator("b").innerText());
  const city = await link
    .locator("xpath=ancestor::section")
    .locator("h3")
    .innerText();
  await link.click();
  await expect(page).toHaveURL(/area=.*#results/);
  const rows = page.locator(".rentalLink");
  await expect(rows).toHaveCount(count);
  expect(await page.locator(".rentalCard h3").allTextContents()).toEqual(
    Array(count).fill(name),
  );
  expect(
    await page
      .locator(".rentalCard > div > small:first-child")
      .allTextContents(),
  ).toEqual(Array(count).fill(city));
});

import { readFileSync } from "node:fs";
test("monthly asking rent matches the exact ad without opening it", async ({
  page,
}) => {
  const records: {
    url: string;
    monthlyRent?: number | null;
    updated: string;
  }[] = JSON.parse(readFileSync("lib/rentals.json", "utf8"));
  const today = Date.parse(
    new Date(Date.now() + 19800000).toISOString().slice(0, 10),
  );
  const expected = new Map(
    records
      .filter((r) => {
        const age = today - Date.parse(r.updated);
        return age >= 0 && age <= 21 * 86400000;
      })
      .map((r) => [r.url, r.monthlyRent]),
  );
  for (const path of ["/rentals", "/"]) {
    await page.goto(path);
    const cards = await page.locator(".rentalLink").evaluateAll((nodes) =>
      nodes.map((n) => ({
        url: n.getAttribute("href")!,
        price: n.closest(".rentalCard")?.querySelector(".adPrice")?.textContent,
      })),
    );
    if (path === "/rentals") expect(cards.length).toBe(expected.size);
    for (const { url, price } of cards) {
      expect(expected.has(url)).toBe(true);
      const amount = expected.get(url);
      expect(price).toBe(
        amount
          ? String.fromCharCode(8377) +
              amount.toLocaleString("en-IN") +
              " / month"
          : "Rent not listed",
      );
    }
  }
});

test("rental costs expand in place on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/rentals");
  const card = page.locator(".rentalCard").first();
  if (!(await card.count())) return;
  await card.locator("summary").click();
  await expect(card.locator("details")).toContainText("Move-in estimate");
  await expect(card.getByText("Security deposit")).toBeVisible();
  await expect(page).toHaveURL(/rentals$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await card.locator("summary").click();
  await expect(card.getByText("Security deposit")).not.toBeVisible();
});

for (const path of ["/map", "/rentals"])
  test("satellite imagery loads on " + path, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText(/demo (listing|apartment|fixtures)|Palm Residences/i);
    if (path === "/map")
      await expect(page.locator('.mapbox[data-rendered="yes"]')).toBeVisible({
        timeout: 20000,
      });
    else
      await expect(page.locator(".leaflet-tile-loaded").first()).toBeVisible();
    const tile = page.waitForResponse(
      (r) =>
        r.url().includes("tiles.maps.eox.at") &&
        r.ok() &&
        r.headers()["content-type"].includes("image/jpeg"),
      { timeout: 20000 },
    );
    const button = page.getByRole("button", { name: "Satellite", exact: true });
    await button.click();
    await tile;
    await expect(page.locator(".satCredit")).toBeVisible();
    await page.waitForTimeout(1800);
    await page
      .locator(".mapbox")
      .first()
      .screenshot({ path: "test-results/sat" + path.slice(1) + ".png" });
    await button.click();
    await expect(page.locator(".satCredit")).toHaveCount(0);
  });

test("homepage dedication fits desktop and mobile", async ({ page }) => {
  await page.goto("/");
  const note = page.locator(".hero h1 + .dedication");
  await expect(note).toHaveText("yeh sirf mere dost Ankit ke liye hai isliye ise koi aur use na krre....Made by Anmol.");
  await expect(note).toHaveCSS("background-color", "rgb(255, 223, 130)");
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(note).toBeInViewport({ ratio: 1 });
    expect(await note.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});
