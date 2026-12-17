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
    const total = name === "Suaves" ? 16 : 17;
    for (let i = 0; i < total; i++) {
      if (i) await page.getByTitle("Sortear novas cores").click();
      used.add(
        await page
          .locator(".choices [aria-pressed=true]")
          .getAttribute("title"),
      );
    }
    expect(used.size).toBe(total);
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
  async function capture(name: string) {
    if (!process.env.SCREENSHOTS) return;
    await page.mouse.move(0, 0);
    await page.waitForTimeout(700);
    await page.screenshot({ path: "docs/" + name + ".jpg", quality: 91 });
  }
  await page.getByTitle("Damasco").click();
  await capture("editor-pt");
  await page.getByText("English").click();
  await page.reload();
  await expect(page.getByText("Download PNG")).toBeVisible();
  await page.getByTitle("Apricot").click();
  await capture("editor");
  await page.getByText("Night", { exact: true }).click();
  await page.getByTitle("Amethyst").click();
  await capture("night");
  await page.locator(".toolbar button").first().click();
  await page.getByText("Banner").click();
  await page.waitForTimeout(350);
  if (process.env.SCREENSHOTS)
    await page.locator("dialog").screenshot({ path: "docs/size.png" });
  await page.getByText("Apply").click();
  await expect(page.locator(".toolbar")).toContainText("1500 × 500");
});
test("luz ambiente acompanha a prévia e o histórico", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const light = () =>
    page.evaluate(() =>
      getComputedStyle(document.body).getPropertyValue("--glow"),
    );
  await page.getByTitle("Damasco").click();
  const warm = await light();
  const [r, g, b] = warm.match(/\d+/g)!.map(Number);
  expect(r).toBeGreaterThan(g);
  expect(g).toBeGreaterThan(b);
  await page.getByTitle("Hortênsia").click();
  expect(await light()).not.toBe(warm);
  await page.getByTitle("Desfazer").click();
  expect(await light()).toBe(warm);
});
test("catálogo e modelos", async ({ page }) => {
  await page.goto("/");
  await page.getByText(/Ver todas/).click();
  await expect(page.locator(".paletteGrid button")).toHaveCount(50);
  await page.getByPlaceholder("Buscar paleta…").fill("orquidea");
  await page.getByText("Orquídea", { exact: true }).click();
  for (const [style, w, h] of [
    ["Halo estriado", 1500, 500],
    ["Cápsulas", 1920, 1080],
  ] as const) {
    await page.getByTitle("Estilo", { exact: true }).click();
    await page.locator(".gallery").getByText(style).click();
    await page.getByText(/Usar modelo/).click();
    await page.reload();
    await expect(page.locator(".toolbar")).toContainText(style);
    const event = page.waitForEvent("download");
    await page.getByText("Baixar PNG").click();
    const download = await event;
    const file = readFileSync(await download.path());
    expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([w, h]);
    await download.saveAs(test.info().outputPath(w + ".png"));
  }
});
test("controles das formas no celular", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByTitle("Estilo", { exact: true }).click();
  await page.locator(".gallery").getByText("Cápsulas").click();
  const controls = page.locator(".shapeControls");
  await controls.locator("input[type=range]").fill("13");
  await controls.locator(".backdropControl").click();
  await page.getByLabel("HEX").fill("#abcdef");
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  await page.getByText("Concluir").click();
  await page.reload();
  await page.getByTitle("Estilo", { exact: true }).click();
  await expect(controls.locator("input[type=range]")).toHaveValue("13");
  await expect(controls.locator(".backdropControl")).toHaveAttribute(
    "value",
    "#abcdef",
  );
  expect(
    await page
      .locator("dialog[open]")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBe(0);
});
test("barra de cápsulas e centralização", async ({ page }) => {
  await page.goto("/");
  await page.getByTitle("Estilo", { exact: true }).click();
  await page.locator(".gallery").getByText("Cápsulas").click();
  await page.getByText("Concluir").click();
  const bar = page.locator("section > .shapeControls");
  await bar.locator(".backdropControl").click();
  await page.getByLabel("HEX").fill("#225588");
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  await bar.locator("input[type=range]").fill("7");
  await page.getByText("Aleatório").click();
  await expect(bar.getByText("Reta")).toHaveAttribute("aria-pressed", "true");
  await bar.getByText("Onda").click();
  await bar.getByText("Reta").click();
  const canvas = page.locator(".stage canvas:not(.fadeCanvas)");
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 90);
  await page.mouse.up();
  await bar.getByText("Centralizar").click();
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("gdpr-last")!).art),
    )
    .toMatchObject({ x: 0, y: 0, bands: 7, ripple: 0, background: -1 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: test.info().outputPath("bar.jpg") });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: test.info().outputPath("mobile.jpg") });
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
});
test("fundo automático, seletor e paletas", async ({ page }) => {
  await page.goto("/");
  await page.getByTitle("Estilo", { exact: true }).click();
  await page.locator(".gallery").getByText("Cápsulas").click();
  await page.getByText("Concluir").click();
  const bg = page.locator(".backdropControl");
  await expect(bg).toHaveAttribute("value", "#dae9ea");
  await bg.click();
  await page.getByLabel("HEX").fill("#123456");
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  await expect(bg).toHaveAttribute("value", "#123456");
  await page.getByTitle("Macaron").click();
  await expect(bg).toHaveAttribute("value", "#e8ddee");
  await bg.click();
  await page.locator(".spectrum").click();
  await page.waitForTimeout(550);
  await page.screenshot({ path: test.info().outputPath("picker.jpg") });
  await page.getByText("Automático", { exact: true }).click();
  await expect(bg).toHaveAttribute("value", "#e8ddee");
  await page.getByLabel("Cor 1", { exact: true }).click();
  await page.getByLabel("HEX").fill("#ba4385");
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  await expect(bg).not.toHaveAttribute("value", "#e8ddee");
});
test("alinhamento dos controles de formas", async ({ page }) => {
  await page.goto("/");
  await page.getByTitle("Estilo", { exact: true }).click();
  await page.locator(".gallery").getByText("Cápsulas").click();
  await page.getByText("Concluir").click();
  const slider = page.locator(".countControl input");
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("11");
  for (const width of [1440, 1024, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 860 });
    const delta = await page.locator(".countControl").evaluate((label) => {
      const mid = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.y + r.height / 2;
      };
      return Math.abs(
        mid(label.querySelector("input")!) -
          mid(label.querySelector("output")!),
      );
    });
    expect(delta).toBeLessThan(1);
    await expect
      .poll(() => page.evaluate(() => document.body.scrollWidth), {
        timeout: 1500,
      })
      .toBe(width);
  }
});
test("sorteio seletivo e comparação sem alterar histórico", async ({
  page,
}) => {
  await page.goto("/");
  const art = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("gdpr-last")!).art);
  const pixels = () =>
    page
      .locator(".stage canvas:not(.fadeCanvas)")
      .evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL("image/jpeg", 0.25),
      );
  const original = await pixels();
  const initial = await art();
  await page.getByTitle("Opções de sorteio").click();
  const dialog = page.locator("dialog[open]");
  await dialog.getByLabel("Ruído").check();
  await dialog.getByLabel("Paleta").uncheck();
  await dialog.getByLabel("Composição").uncheck();
  await expect(dialog.getByLabel("Ruído")).toBeDisabled();
  await page.screenshot({ path: test.info().outputPath("options.jpg") });
  await dialog.getByText("Sortear agora").click();
  const next = await art();
  expect(next.grain).not.toEqual(initial.grain);
  expect({ ...next, grain: initial.grain }).toEqual(initial);
  await page.keyboard.down("b");
  await expect(page.getByText("Antes", { exact: true })).toBeVisible();
  expect((await pixels()) === original).toBeTruthy();
  await page.keyboard.up("b");
  await expect(page.locator(".compareLabel")).toHaveCount(0);
  expect(await art()).toEqual(next);
  await page.reload();
  await page.getByTitle("Opções de sorteio").click();
  await expect(dialog.getByLabel("Ruído")).toBeChecked();
  await dialog.getByText("Restaurar padrão").click();
  await expect(dialog.getByLabel("Composição")).toBeChecked();
});
test("guias durante o arraste", async ({ page }) => {
  await page.goto("/");
  const c = page.locator(".stage canvas:not(.fadeCanvas)");
  const r = (await c.boundingBox())!;
  await page.mouse.move(r.x + 40, r.y + 40);
  await page.mouse.down();
  await page.mouse.move(r.x + 41, r.y + 90);
  await expect(page.locator(".guides i")).toBeVisible();
  await page.keyboard.down("Alt");
  await page.mouse.move(r.x + 42, r.y + 90);
  await expect(page.locator(".guides i")).toHaveCount(0);
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await expect(page.locator(".guides")).toHaveCount(0);
});
