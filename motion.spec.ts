import { test, expect } from "@playwright/test";
test("Cápsulas circulam os tons sem mover as formas", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  const result = await page.evaluate(async () => {
    const { frame } = await import("/studio.ts" as string),
      { paint, initial } = await import("/render.ts" as string);
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const art = {
      ...initial,
      style: 9,
      bands: 3,
      ripple: 1,
      flow: 0,
      grain: 0,
      seed: 1,
      colors: ["#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff"],
    };
    function sample(n: number) {
      const value = frame(art, (n * 2 * Math.PI) / 3);
      paint(c, value, 900, 400);
      return {
        colors: [246, 450, 653].map((x) =>
          Array.from(ctx.getImageData(x, 200, 1, 1).data.slice(0, 3)),
        ),
        fixed: [value.x, value.y, value.seed],
        bg: [...ctx.getImageData(0, 0, 1, 1).data],
      };
    }
    return [0, 0.5, 1, 2, 3].map(sample);
  });
  const [start, half, one, two, end] = result;
  const [a, b, c] = start.colors;
  expect(one.colors).toEqual([c, a, b]);
  expect(two.colors).toEqual([b, c, a]);
  expect(half.colors[0][0]).toBeCloseTo(128, -1);
  expect(end).toEqual(start);
  for (const sample of result) {
    expect(sample.fixed).toEqual([0, 0, 1]);
    expect(sample.bg).toEqual(start.bg);
  }
});
test("malha, movimento e exportações", async ({ page }) => {
  test.setTimeout(45000);
  page.setDefaultTimeout(5500);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  const action = async (label: string) => {
    await page.locator(".stage canvas:not(.fadeCanvas)").waitFor();
    await page.getByTitle(/⌘ K/).click();
    await page.locator(".commands").getByText(label, { exact: true }).click();
  };
  const done = () =>
    page.locator(".sheet").getByText("Concluir", { exact: true }).click();
  const file = async (label: string) => {
    const wait = page.waitForEvent("download");
    await page.locator(".sheet").getByText(label, { exact: true }).click();
    return await wait;
  };
  await action("Editor de malha");
  await page.getByLabel("Ponto 1", { exact: true }).press("ArrowLeft");
  await expect(page.locator(".point")).toHaveCount(5);
  await done();
  await action("Efeitos");
  await page.getByLabel("Vidro", { exact: true }).fill("30");
  await done();
  await action("Tipografia");
  await page.locator("textarea").fill("Café ☀");
  await done();
  await action("Movimento");
  await page.getByLabel("Duração (s)", { exact: true }).fill("2");
  await page.getByLabel("Timeline").fill("50");
  await page.locator(".sheet select").last().selectOption("0");
  await done();
  await action("Pacotes e GIF");
  const project = await file("Salvar projeto .gdpr");
  await page.locator(".sheet select").first().selectOption("GIF");
  const gif = await file("Exportar");
  expect(gif.suggestedFilename()).toBe("gdpr.gif");
  await page.keyboard.press("Escape");
  await action("Abrir projeto .gdpr");
  await page.locator("input[type=file]").setInputFiles(await project.path());
  await expect(page.getByText("Projeto aberto")).toBeVisible();
  await page.reload();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("gdpr-last")!).art.fx.text,
    ),
  ).toBe("Café ☀");
  await page.setViewportSize({ width: 375, height: 812 });
  await action("Editor de malha");
  await page.waitForTimeout(400);
  await page.screenshot({ path: test.info().outputPath("mesh.jpg") });
  expect(errors).toEqual([]);
});
test("camadas, paleta flexível, CSS e interface compacta", async ({ page }) => {
  page.setDefaultTimeout(5000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  const action = async (label: string) => {
    await page.getByTitle(/⌘ K/).click();
    await page.locator(".commands").getByText(label, { exact: true }).click();
  };
  const close = () => page.keyboard.press("Escape");
  await action("Camadas");
  await page.locator(".sheet select").first().selectOption("0");
  await page.getByText("Duplicar").click();
  await expect(page.locator(".layerItem")).toHaveCount(2);
  await close();
  await action("Editar paleta");
  await page.getByText("Adicionar cor", { exact: false }).click();
  await expect(page.locator(".stopLine")).toHaveCount(6);
  await close();
  await page.getByTitle("Estilo", { exact: true }).click();
  await page.locator(".gallery").getByText("Linear").click();
  await close();
  await action("Código e SVG");
  await expect(page.locator("textarea")).toHaveValue(/linear-gradient/);
  await close();
  await page.getByLabel("Cor 1", { exact: true }).click();
  await page.locator(".formatChoice").selectOption("HSL");
  await page.getByLabel("HSL", { exact: true }).fill("hsl(0 100% 50%)");
  await page.getByLabel("HSL", { exact: true }).press("Enter");
  await expect(page.getByLabel("Cor 1", { exact: true })).toHaveAttribute(
    "value",
    "#ff0000",
  );
  await page.setViewportSize({ width: 375, height: 812 });
  for (const label of [
    "Galeria e códigos",
    "Formatos sociais",
    "Movimento",
    "Correção de cor",
    "Efeitos",
    "Tipografia",
    "Pacotes e GIF",
    "Ampliar prévia",
  ]) {
    await action(label);
    expect(
      await page
        .locator("dialog[open]")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBe(0);
    await close();
  }
  expect(errors).toEqual([]);
});
test("GIF de 3 cápsulas e arquivo de projeto", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  await page.getByTitle(/⌘ K/).click();
  await page.getByText("Galeria e códigos", { exact: true }).click();
  await page.locator(".gallery").getByText("Mel e vinho").click();
  await page.locator(".countControl input").fill("3");
  await page.getByLabel("Ruído", { exact: true }).fill("0");
  await page.getByTitle(/⌘ K/).click();
  await page.getByText("Movimento", { exact: true }).click();
  await page.getByLabel("Duração (s)", { exact: true }).fill("3");
  await page.getByText("Concluir", { exact: true }).click();
  await page.getByTitle(/⌘ K/).click();
  await page.getByText("Pacotes e GIF", { exact: true }).click();
  const get = async (label: string, path: string) => {
    const ev = page.waitForEvent("download");
    await page.locator(".sheet").getByText(label, { exact: true }).click();
    const dl = await ev;
    await dl.saveAs(test.info().outputPath(path));
  };
  await get("Salvar projeto .gdpr", "capsulas.gdpr");
  await page.locator(".sheet select").first().selectOption("GIF");
  await page.locator(".sheet select").last().selectOption("24");
  await get("Exportar", "capsulas.gif");
});
test("render, formatos e arquivos", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  const results = await page.evaluate(async () => {
    const { initial, paint } = await import("/render.ts" as string);
    const { frame, restore, snapshot } = await import("/studio.ts" as string);
    const { codeFor, batch } = await import("/outputs.ts" as string);
    const art = {
      ...initial,
      style: 9,
      bands: 3,
      grain: 0,
      fx: { duration: 2, alpha: true },
    };
    const c = document.createElement("canvas");
    paint(c, art, 256, 128);
    const alpha = c.getContext("2d")!.getImageData(0, 0, 1, 1).data[3];
    const reversed = frame(
      { ...art, fx: { reverse: true } },
      (2 * Math.PI) / 3,
    ).cycle;
    const scene = { art, size: [256, 128] };
    const svg = codeFor(scene, "SVG");
    const rects = new DOMParser()
      .parseFromString(svg, "image/svg+xml")
      .querySelectorAll("rect").length;
    const invalid = restore(
      JSON.stringify({ ...scene, art: { ...art, fx: { duration: 0 } } }),
    );
    const big = await snapshot(
      { ...initial, grain: 0 },
      7680,
      4320,
      "image/png",
      1,
    );
    const dims = await createImageBitmap(big);
    const size = [dims.width, dims.height];
    dims.close();
    const files: string[] = [];
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      files.push(this.download);
    };
    try {
      for (const mode of ["sizes", "themes", "frames", "wallpaper"]) {
        await batch(scene, mode, 8, () => {}, new AbortController().signal);
      }
    } finally {
      HTMLAnchorElement.prototype.click = click;
    }
    return { alpha, reversed, rects, invalid, size, files };
  });
  expect(results.alpha).toBe(0);
  expect(results.reversed).toBeCloseTo(2 / 3);
  expect(results.rects).toBe(3);
  expect(results.invalid).toBeNull();
  expect(results.size).toEqual([7680, 4320]);
  expect(results.files).toEqual([
    "gdpr-sizes.zip",
    "gdpr-themes.zip",
    "gdpr-frames.zip",
    "gdpr-wallpaper.html",
  ]);
});
test("morph entre estilos mistura pixels e retorna à origem", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  const values = await page.evaluate(async () => {
    const { initial, paint } = await import("/render.ts" as string);
    const { frame } = await import("/studio.ts" as string);
    const c = document.createElement("canvas");
    const art = {
      ...initial,
      style: 0,
      grain: 0,
      colors: Array(5).fill("#000000"),
      fx: {
        keys: [
          {
            ...initial,
            grain: 0,
            at: 0.5,
            style: 7,
            colors: Array(5).fill("#ffffff"),
          },
        ],
      },
    };
    return [0, 0.25, 0.5, 0.75, 1].map((t) => {
      paint(c, frame(art, 2 * Math.PI * t), 64, 64);
      return c.getContext("2d")!.getImageData(32, 32, 1, 1).data[0];
    });
  });
  expect(values[0]).toEqual(values[4]);
  expect(values[2] - values[0]).toBeGreaterThan(180);
  for (const v of [values[1], values[3]])
    expect(Math.abs(v - (values[0] + values[2]) / 2)).toBeLessThan(2);
});
test("PNG por faixas, temas, WebGL e componente React", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  const result = await page.evaluate(async () => {
    const { largePng } = await import("/largePng.ts" as string);
    const { codeFor } = await import("/outputs.ts" as string);
    const { initial, paint } = await import("/render.ts" as string);
    const scene = { art: { ...initial, style: 6 }, size: [600, 400] };
    const deltas = [];
    for (const style of [6, 8, 9]) {
      const art = { ...initial, style, grainSize: 3 };
      const img = await createImageBitmap(await largePng(art, 600, 400));
      const c = document.createElement("canvas");
      paint(c, art, 600, 400);
      const ctx = c.getContext("2d")!;
      const a = ctx.getImageData(0, 0, 600, 400).data;
      ctx.drawImage(img, 0, 0);
      img.close();
      const b = ctx.getImageData(0, 0, 600, 400).data;
      deltas.push(
        a.reduce(
          (s: number, v: number, i: number) => s + Math.abs(b[i] - v),
          0,
        ) / a.length,
      );
    }
    const json = JSON.parse(codeFor(scene, "JSON"));
    return {
      deltas,
      jsx: codeFor(scene, "React"),
      webgl: codeFor(scene, "WebGL"),
      light: json.light,
      dark: json.dark,
      ok: !!document.createElement("canvas").getContext("webgl2"),
    };
  });
  for (const delta of result.deltas) expect(delta).toBeLessThan(1);
  expect(result.light).not.toEqual(result.dark);
  const { transformWithOxc } = await import("vite");
  const { code } = await transformWithOxc(result.jsx, "Gradient.jsx", {
    jsx: { runtime: "classic" },
  });
  const component = new Function(
    "React",
    code.replace("export default", "return"),
  )(await import("react"));
  const { renderToStaticMarkup } = await import("react-dom/server");
  expect(renderToStaticMarkup(component())).toContain("linear-gradient");
  if (result.ok) {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setContent(result.webgl);
    await expect(page.locator("canvas")).toHaveCount(1);
    expect(errors).toEqual([]);
  }
});
test("wallpaper offline com economia, pausa e movimento reduzido", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.evaluate(async () => {
    const { batch } = await import("/outputs.ts" as string);
    const { initial } = await import("/render.ts" as string);
    await batch(
      {
        art: { ...initial, style: 9, bands: 3, fx: { duration: 2 } },
        size: [320, 180],
      },
      "wallpack",
      12,
      () => {},
      new AbortController().signal,
    );
  });
  const { readFile } = await import("node:fs/promises");
  const { unzipSync, strFromU8 } = await import("fflate");
  const files = unzipSync(await readFile(await (await download).path()));
  expect(Object.keys(files).sort()).toEqual([
    "eco.html",
    "gradient.gdpr",
    "index.html",
    "still.png",
  ]);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("about:blank");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent(strFromU8(files["index.html"]));
  const picture = page.locator("img");
  const first = await picture.getAttribute("src");
  expect(first).toContain("data:image/");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => picture.getAttribute("src")).not.toBe(first);
  await page.keyboard.press("Space");
  const held = await picture.getAttribute("src");
  await page.waitForTimeout(240);
  expect(await picture.getAttribute("src")).toBe(held);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => picture.getAttribute("src")).toBe(first);
  expect(errors).toEqual([]);
});
