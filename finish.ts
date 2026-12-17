import type { Art } from "./render";
export const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const hex = (values: number[]) =>
  "#" +
  values
    .map((n) =>
      Math.round(Math.min(255, Math.max(0, n)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
export function tones(art: Art) {
  const fx = art.fx ?? {};
  const stops = fx.stops ?? art.colors;
  const colors = stops.map((c) => {
    const [r, g, b] = rgb(c),
      l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return [r, g, b].map((v, i) => {
      const channel =
        l +
        (v - l) * (1 + (fx.saturation ?? 0) / 100) +
        (1 - i) * (fx.temperature ?? 0) * 0.62;
      return Math.min(
        255,
        Math.max(
          0,
          ((channel - 128) * (1 + (fx.contrast ?? 0) / 100) + 128) *
            2 ** ((fx.exposure ?? 0) / 65),
        ),
      );
    });
  });
  if (art.style >= 8 || colors.length === 5) return colors;
  return Array.from({ length: 5 }, (_, j) => {
    const p = (j * (colors.length - 1)) / 4,
      i = Math.floor(p);
    return colors[i].map(
      (v, c) => v + ((colors[i + 1]?.[c] ?? v) - v) * (p - i),
    );
  });
}
export function finish(out: CanvasRenderingContext2D, art: Art) {
  const fx = art.fx;
  if (!fx) return;
  const { width: w, height: h } = out.canvas;
  const { glass = 0, fringe = 0, dither = 0, leak = 0, metal = 0 } = fx;
  out.save();
  if (glass || fringe || metal || dither || fx.mono) {
    const block = Math.max(
      1,
      Math.round(dither ? (w * (fx.pixel ?? 3)) / 1000 : 1),
    );
    const n = Math.ceil(w / block),
      m = Math.ceil(h / block);
    const layer = document.createElement("canvas");
    layer.width = n;
    layer.height = m;
    const ctx = layer.getContext("2d")!;
    if (glass)
      ctx.filter = "blur(" + ((fx.blur ?? 40) * glass * n) / 560000 + "px)";
    ctx.drawImage(out.canvas, 0, 0, n, m);
    const src = ctx.getImageData(0, 0, n, m).data;
    const dst = ctx.createImageData(n, m),
      data = dst.data;
    const angle = ((fx.direction ?? 0) * Math.PI) / 180,
      distance = (n * fringe) / 6000,
      offset = Math.round(distance * Math.cos(angle)),
      vertical = Math.round(distance * Math.sin(angle));
    const relief = (fx.relief ?? 50) * 0.00124;
    const pattern = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const levels = (fx.steps ?? 6) - 1;
    for (let y = 0, p = 0; y < m; y++)
      for (let x = 0; x < n; x++, p += 4) {
        const u = glass
          ? Math.round(x + (Math.sin((x / n) * 105) * n * glass) / 7000)
          : x;
        const center = 4 * (y * n + Math.max(0, Math.min(n - 1, u)));
        const lum =
          0.21 * src[center] + 0.72 * src[center + 1] + 0.07 * src[center + 2];
        const wave = metal
          ? Math.sin(lum * relief + Math.sin((x / n) * 9) + (y / m) * 6)
          : 0;
        for (let k = 0; k < 3; k++) {
          const index =
            4 *
              (Math.max(0, Math.min(m - 1, y + (1 - k) * vertical)) * n +
                Math.min(n - 1, Math.max(0, u + (1 - k) * offset))) +
            k;
          let value = fx.mono ? lum : src[index];
          if (metal)
            value +=
              ((115 +
                90 * wave +
                52 * wave ** 6 +
                (fx.iridescence ?? 0) * Math.sin(wave * 4 + k * 2.094) -
                value) *
                metal) /
              100;
          if (dither)
            value =
              (Math.floor(
                (value / 255) * levels +
                  (pattern[(x % 4) + 4 * (y % 4)] + 0.5) / 16,
              ) *
                255) /
              levels;
          data[p + k] = value;
        }
        data[p + 3] = src[center + 3];
      }
    ctx.putImageData(dst, 0, 0);
    if (glass) out.globalAlpha = (fx.opacity ?? 100) / 100;
    if (out.globalAlpha === 1) out.clearRect(0, 0, w, h);
    out.imageSmoothingEnabled = false;
    out.drawImage(layer, 0, 0, w, h);
    out.globalAlpha = 1;
  }
  if (leak) {
    const light = out.createRadialGradient(
      ((fx.lightX ?? 4) * w) / 100,
      ((fx.lightY ?? 74) * h) / 100,
      0,
      ((fx.lightX ?? 4) * w) / 100,
      ((fx.lightY ?? 74) * h) / 100,
      ((fx.reach ?? 78) / 100) * Math.max(w, h),
    );
    const warm = (fx.warmth ?? 100) / 100;
    light.addColorStop(0, `rgb(${185 + 70 * warm},242,${255 - 69 * warm})`);
    light.addColorStop(0.36, `rgb(${32 + 223 * warm},88,${255 - 223 * warm})`);
    light.addColorStop(1, "transparent");
    out.globalAlpha = leak / 100;
    out.globalCompositeOperation = fx.alpha ? "source-atop" : "screen";
    out.fillStyle = light;
    out.fillRect(0, 0, w, h);
  }
  out.restore();
  if (fx.text) {
    out.save();
    const size = (Math.min(w, h) * (fx.fontSize ?? 12)) / 100;
    out.font =
      (fx.weight ?? "600") + " " + size + "px " + (fx.font ?? "system-ui");
    out.textAlign = fx.align ?? "center";
    out.textBaseline = "middle";
    out.letterSpacing = (size * (fx.spacing ?? 0)) / 100 + "px";
    out.fillStyle = fx.ink ?? "#ffffff";
    const lines = fx.text.split("\n");
    lines.forEach((line, i) =>
      out.fillText(
        line,
        (w * (fx.textX ?? 50)) / 100,
        (h * (fx.textY ?? 50)) / 100 +
          (i - (lines.length - 1) / 2) * size * 1.15,
        w * 0.96,
      ),
    );
    out.restore();
  }
}
