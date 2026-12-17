import { capsuleBackdrop } from "./palettes";
import type { Art } from "./render";

function ramp(rgb: number[][], position: number) {
  const t = Math.min(1, Math.max(0, position)) * (rgb.length - 1);
  const i = Math.min(rgb.length - 2, Math.floor(t));
  return rgb[i].map((v, c) => v + (rgb[i + 1][c] - v) * (t - i));
}

export function drawShapes(
  out: CanvasRenderingContext2D,
  art: Art,
  rgb: number[][],
  resolution: number,
  w = out.canvas.width,
  h = out.canvas.height,
) {
  const { x, y, seed, soft, flow } = art;
  const halo = art.style === 8;
  const count = art.bands || (halo ? 16 : 10);
  const background =
    art.background < 0
      ? halo
        ? 0x161616
        : parseInt(capsuleBackdrop(art.fx?.stops ?? art.colors).slice(1), 16)
      : art.background;
  const wave = Math.sin(seed / 2);
  if (!halo) {
    out.fillStyle = "#" + background.toString(16).padStart(6, "0");
    if (art.fx?.alpha) out.clearRect(0, 0, w, h);
    else out.fillRect(0, 0, w, h);
    const pitch = 1 - flow * 0.0067;
    const width = (0.678 * w) / (1 + (count - 1) * pitch);
    const height = 0.66 * h;
    out.save();
    out.shadowColor = "rgba(40,10,10,.13)";
    out.shadowBlur = Math.min(width, height) * 0.08;
    const shift = (art.cycle ?? 0) * count;
    const step = Math.floor(shift),
      fraction = shift - step;
    const ease = fraction * fraction * (3 - 2 * fraction);
    const stops = Array.from({ length: count }, (_, i) =>
      ramp(rgb, i / (count - 1)),
    );
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const index = (i - step + count) % count;
      const next = stops[(index + count - 1) % count];
      const color = stops[index].map((v, j) => v + (next[j] - v) * ease);
      out.fillStyle = "rgb(" + color.join(" ") + ")";
      out.beginPath();
      out.roundRect(
        (0.161 + x) * w + i * width * pitch,
        (0.17 + y + 0.09 * art.ripple * Math.sin(seed + t * 2 * Math.PI)) * h,
        width,
        height,
        (Math.min(width, height) * soft) / 200,
      );
      out.fill();
    }
    out.restore();
    return;
  }
  const field = document.createElement("canvas");
  const columns = Math.ceil((resolution * 2) / count);
  const nx = (field.width = columns * count);
  const ny = (field.height = resolution);
  const ctx = field.getContext("2d")!;
  const image = ctx.createImageData(nx, ny);
  const base = [16, 8, 0].map((shift) => (background >> shift) & 255);
  const feather = 0.075 + soft * 0.002;
  for (let j = 0, p = 0; j < ny; j++) {
    const v = (j + 0.5) / ny - y;
    const color = ramp(rgb, (v - 0.12) / 0.76);
    for (let i = 0; i < nx; i++) {
      const offset = ((((i % columns) + 0.5) / columns - 0.5) * flow) / 120;
      const u = (i + 0.5) / nx - 0.5 - x - offset / count;
      const arch = 1 - Math.exp(-5 * u * u);
      const dy = v - 0.5 - 0.22 * arch + 0.065 * wave * Math.sin(7 * u + seed);
      const radius = Math.abs(dy) + 0.08 * arch;
      const a = Math.min(
        1,
        Math.max(0, (0.32 + feather - radius) / (2 * feather)),
      );
      const glow = a * a * (3 - 2 * a);
      const light = 0.15 + 0.85 * glow * (1 - 0.19 * arch + offset * u * 0.35);
      for (let c = 0; c < 3; c++)
        image.data[p++] = base[c] + (color[c] - base[c]) * light;
      image.data[p++] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  out.drawImage(field, 0, 0, w, h);
}
