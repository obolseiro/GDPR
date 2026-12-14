export const palettes = [
  "f3eee3 b5d0df 599ea8 8bb8a1 dce1bd",
  "feece6 f5c2e7 b28fc9 cba6f7 f5e0dc",
  "fff3de f4b8a3 d78889 f1bfa4 f9e2af",
  "edf4e7 a6e3d1 5a9e90 a6cda6 f4ebc4",
  "eff1ff b4befe 8187c2 89b4df cddff9",
  "f6eee2 d6beab 997b80 c09e98 ebd4be",
  "fff1c9 ffa688 d85261 f58952 ffd89b",
  "f4dcff 929dea 5748ad c997ed ffbacb",
  "f3f7cd b5ce79 356551 6caa83 e0d68b",
  "fff3e6 f49ac0 a64381 fe9588 ffd3ad",
  "ccdfff 6da5ef 202976 4166ce 99efe7",
  "fff9ab ffd36a f07139 fba047 ffe693",
  "88c0d0 5e81ac 242d43 434c5e 8fbcbb",
  "cba6f7 8154a0 1e1e2e 433368 f5c2e7",
  "e6aa85 a14e69 301f39 633049 d67874",
  "94e2d5 298181 122835 164759 76b9a2",
  "e5b97c 89593f 251f29 533a34 da8955",
  "90aafa 404cb2 10152d 222662 7884ed",
].map((row) => row.split(" ").map((hex) => "#" + hex));
export const initial = {
  colors: palettes[0],
  collection: 0,
  grain: 38,
  flow: 55,
  soft: 64,
  seed: 0,
  style: 0,
  x: 0,
  y: 0,
  angle: 0,
  grainSize: 1,
  texture: 0,
};
export type Art = typeof initial;

function ambientLight(
  { data, width, height }: ImageData,
  right = false,
  bottom = true,
) {
  const channels = [0, 0, 0];
  let total = 0;
  for (let y = 0; y < height; y += 12) {
    for (let x = 0; x < width; x += 12) {
      const weight =
        0.08 +
        ((right ? x / width : 1 - x / width) *
          (bottom ? y / height : 1 - y / height)) **
          2;
      const offset = 4 * (y * width + x);
      for (let c = 0; c < 3; c++) channels[c] += data[offset + c] * weight;
      total += weight;
    }
  }
  const peak = Math.max(...channels);
  const spread = Math.max(42 * total, peak - Math.min(...channels));
  return (
    "rgb(" +
    channels
      .map((value) => Math.round(251 - (32 * (peak - value)) / spread))
      .join(" ") +
    ")"
  );
}

export function paint(
  canvas: HTMLCanvasElement,
  art: Art,
  w: number,
  h: number,
  onLight?: (...colors: string[]) => void,
  resolution = 384,
) {
  const { colors, grain, flow, soft, seed } = art;
  const rgb = colors.map((hex) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
  );
  const field = document.createElement("canvas");
  const n = (field.width = field.height = resolution);
  const ctx = field.getContext("2d")!,
    data = ctx.createImageData(n, n);
  const { sin, cos, hypot, exp } = Math,
    k = flow / 100,
    blur = 0.42 + soft * 0.011;
  const bell = (d: number, s: number) => exp(-((d / (s * blur)) ** 2));
  const theta = (art.angle * Math.PI) / 180;
  const dx = cos(theta),
    dy = sin(theta);
  const weights = new Float64Array(5);
  for (let j = 0, p = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = i / n - 0.5 - art.x,
        v = j / n - 0.5 - art.y;
      const x =
        0.5 +
        u * cos(seed) -
        v * sin(seed) +
        k * (0.13 * sin(5 * v + seed) + 0.07 * cos(7 * u - 4 * v + seed));
      const y =
        0.5 + v * cos(seed) + u * sin(seed) + k * 0.13 * sin(7 * u + seed * 3);
      const r = hypot(x - 0.47, (y - 0.39) * 0.74);
      if (art.style === 0) {
        weights[0] =
          0.065 +
          2 * bell(x - 0.02, 0.18) +
          1.1 * bell(hypot(x - 0.89, y - 0.96), 0.22) +
          0.62 * bell(r - 0.39, 0.05);
        weights[1] =
          0.12 +
          1.3 * bell(hypot(x - 0.4, y - 0.94), 0.31) +
          0.9 * bell(x - 0.24, 0.083);
        weights[2] =
          0.045 +
          2 * bell(hypot(x - 0.44, y - 0.19), 0.15) +
          1.4 * bell(r - 0.315, 0.084);
        weights[3] =
          0.08 +
          2.3 * bell(hypot(x - 0.8, y - 0.14), 0.32) +
          1.5 * bell(hypot(x - 0.42, y - 0.55), 0.16);
        weights[4] =
          0.04 +
          1.45 * bell(r - 0.218, 0.068) +
          0.72 * bell(hypot(x - 0.63, y - 0.65), 0.21);
      } else if (art.style === 2 || art.style === 5) {
        for (let m = 0; m < 5; m++) {
          const phase = m * 1.257 + seed * 0.35;
          const distance = hypot(
            x - 0.5 - 0.4 * cos(phase),
            y - 0.5 - 0.38 * sin(phase),
          );
          weights[m] =
            art.style === 2
              ? 0.003 + bell(distance, 0.31)
              : 0.035 + bell(distance, 0.18) + 0.28 * bell(distance, 0.38);
        }
        if (art.style === 5) weights[2] += 0.58;
      } else {
        let position = 0;
        switch (art.style) {
          case 1:
            position = y + 0.23 * sin(5 * x + seed) + 0.12 * sin(9 * x + 4 * y);
            break;
          case 3:
            position =
              0.5 +
              0.42 *
                sin(9 * y + 3 * sin(4 * x) + seed + 1.3 * sin(6 * y + 3 * x));
            break;
          case 4:
            position =
              0.5 + 0.45 * sin(5 * x + 3 * sin(6 * y + 2 * cos(5 * x)) + seed);
            break;
          case 6:
            position = 0.5 + (u * dx + v * dy) / (Math.abs(dx) + Math.abs(dy));
            break;
          case 7:
            position = hypot(u, v) * 1.65;
            break;
        }
        for (let m = 0; m < 5; m++)
          weights[m] = bell(
            Math.min(1, Math.max(0, position)) - m * 0.25,
            art.style >= 6 ? 0.16 : 0.22,
          );
      }
      let sum = 0,
        a = 0,
        b = 0,
        c = 0;
      for (let t = 0; t < 5; t++) {
        const f = weights[t];
        sum += f;
        a += f * rgb[t][0];
        b += f * rgb[t][1];
        c += f * rgb[t][2];
      }
      data.data[p++] = a / sum;
      data.data[p++] = b / sum;
      data.data[p++] = c / sum;
      data.data[p++] = 255;
    }
  onLight?.(
    ambientLight(data),
    ambientLight(data, true),
    ambientLight(data, false, false),
    ambientLight(data, true, false),
  );
  ctx.putImageData(data, 0, 0);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const out = canvas.getContext("2d")!;
  out.drawImage(field, 0, 0, w, h);
  if (!grain) return;
  let state = 12345;
  function random() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state / 4294967296;
  }
  const unit = art.grainSize;
  const line = new Float32Array(Math.ceil(w / unit) * 3);
  for (let top = 0; top < h; top += 256) {
    const strip = out.getImageData(0, top, w, Math.min(256, h - top)),
      d = strip.data;
    for (let row = 0; row < strip.height; row++) {
      if ((top + row) % unit === 0)
        for (let m = 0; m < line.length; m += 3) {
          const noise = () => (random() + random() + random()) * grain * 0.58;
          const base = art.texture === 2 ? random() * grain * 0.96 : noise();
          line[m] = base;
          line[m + 1] = art.texture === 1 ? noise() : base;
          line[m + 2] = art.texture === 1 ? noise() : base;
        }
      for (let x = 0, i = row * w * 4; x < w; x++, i += 4) {
        const l = Math.floor(x / unit) * 3;
        d[i] += line[l];
        d[i + 1] += line[l + 1];
        d[i + 2] += line[l + 2];
      }
    }
    out.putImageData(strip, 0, top);
  }
}
