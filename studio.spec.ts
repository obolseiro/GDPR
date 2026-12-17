import { test, expect } from "@playwright/test";
test.setTimeout(60000);
test("studio", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const title = (s: string) => page.getByTitle(s, { exact: true });
  const click = (s: string) =>
    page.getByText(s, { exact: true }).first().click();
  const escape = () => page.keyboard.press("Escape");
  await click("English");
  await page.waitForTimeout(800);
  await page.screenshot({ path: test.info().outputPath("screen.jpg") });
  const canvas = page.locator(".stage canvas:not(.fadeCanvas)");
  const rect = (await canvas.boundingBox())!;
  await page.mouse.move(rect.x + 50, rect.y + 50);
  await page.mouse.down();
  await page.mouse.move(rect.x + 170, rect.y + 140, { steps: 4 });
  await page.mouse.up();
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("gdpr-last")!).art.x),
    )
    .toBeGreaterThan(0);
  await title("Undo").click();
  await title("Lock 1").click();
  const first = page.getByLabel("Color 1", { exact: true });
  const color = await first.getAttribute("value");
  await title("Pick a new palette").click();
  expect(await first.getAttribute("value")).toBe(color);
  await title("Style").click();
  await page.locator(".gallery").getByText("Linear").click();
  await click("Done");
  await title("Variations").click();
  await page.locator(".gallery button").first().click();
  await title("Favorites").click();
  await title("Library").click();
  await expect(page.locator(".gallery").first().locator("button")).toHaveCount(
    1,
  );
  await escape();
  await title("Share link").click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain("#g=");
  await page.reload();
  await title("Style").click();
  await page.locator(".gallery").getByText("Liquid").click();
  await click("Done");
  await page.goto(link);
  await expect(page.locator(".toolbar")).toContainText("Linear");
  await page.keyboard.press("Control+k");
  await click("Dark");
  await page.waitForTimeout(450);
  await page.screenshot({ path: test.info().outputPath("tools.jpg") });
  await click("Mockups");
  await page.locator(".sheet select").selectOption("1");
  await escape();
  await title("Animate").click();
  await page.waitForTimeout(250);
  await title("Pause").click();
  await title("Advanced settings").click();
  await click("Uniform");
  await click("Done");
  await page.locator("input[type=file]").setInputFiles("docs/editor.jpg");
  await expect(page.getByText("Palette extracted")).toBeVisible();
  await title("Export").click();
  await click("Copy image");
  await expect(page.getByText("Image copied")).toBeVisible();
  for (const format of ["JPEG", "WEBP", "Video"]) {
    await title("Export").click();
    await click(format);
    const event = page.waitForEvent("download", { timeout: 13000 });
    await click("Download");
    const dl = await event;
    expect(dl.suggestedFilename()).toMatch(
      format === "Video" ? /webm|mp4/ : new RegExp(format.toLowerCase()),
    );
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(450);
  await page.screenshot({
    path: test.info().outputPath("mobile.jpg"),
    fullPage: true,
  });
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
  expect(errors).toEqual([]);
});
