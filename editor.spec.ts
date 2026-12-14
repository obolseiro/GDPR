import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("editor e PNG", async ({ page }) => {
  await page.goto("/");
  await page.waitForSelector("canvas");
  expect(
    await page
      .locator(".toolbar")
      .evaluate((el) => el.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(720);
  await page.getByText("Aleatório").click();
  await page.getByTitle("Desfazer").click();
  await page.getByText("1800 × 1200 px").click();
  await page.getByText("1500 × 500").click();
  await page.getByText("Aplicar").click();
  const event = page.waitForEvent("download");
  await page.getByText("Baixar PNG").click();
  const file = readFileSync(await (await event).path());
  expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([1500, 500]);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
});
test("sorteio de paletas", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Suaves", "Vivas", "Noturnas"]) {
    await page.getByText(name, { exact: true }).click();
    const used = new Set();
    for (let i = 0; i < 6; i++) {
      if (i) await page.getByTitle("Sortear novas cores").click();
      used.add(
        await page
          .locator(".choices [aria-pressed=true]")
          .getAttribute("title"),
      );
    }
    expect(used.size).toBe(6);
  }
});
test("posição do Aplicar e inversão", async ({ page }) => {
  await page.goto("/");
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 720 });
    await page.locator(".toolbar button").first().click();
    const dialog = page.locator("dialog"),
      apply = dialog.getByText("Aplicar");
    await dialog.getByText("Banner").click();
    await dialog.getByTitle("Inverter dimensões").click();
    await expect(dialog.locator("input").first()).toHaveValue("500");
    const before = await apply.boundingBox();
    await apply.hover();
    await page.waitForTimeout(300);
    expect(await apply.boundingBox()).toEqual(before);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
});
test("English and GitHub", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/");
  await expect(page.locator("footer a")).toHaveAttribute(
    "href",
    "https://github.com/obolseiro",
  );
  if (process.env.SCREENSHOTS)
    await page.screenshot({ path: "docs/editor.jpg", quality: 91 });
  await page.getByText("English").click();
  await page.reload();
  await expect(page.getByText("Download PNG")).toBeVisible();
  await page.getByText("Night", { exact: true }).click();
  await page.getByTitle("Amethyst").click();
  if (process.env.SCREENSHOTS)
    await page.screenshot({ path: "docs/night.jpg", quality: 91 });
  await page.locator(".toolbar button").first().click();
  await page.getByText("Banner").click();
  await page.waitForTimeout(350);
  if (process.env.SCREENSHOTS)
    await page.locator("dialog").screenshot({ path: "docs/size.png" });
  await page.getByText("Apply").click();
  await expect(page.locator(".toolbar")).toContainText("1500 × 500");
});
