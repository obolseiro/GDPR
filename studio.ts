import { extras } from "./model";
import { initial, paint, palettes, type Art } from "./render";
export type Scene = { art: Art; size: number[] };
export function restore(raw: string | null): Scene | null {
  try {
    const { art, size } = JSON.parse(raw || "null");
    if (
      !Array.isArray(size) ||
      size.length !== 2 ||
      size[0] * size[1] > 36000000 ||
      !size.every((v) => Number.isInteger(v) && v >= 1 && v <= 7680)
    )
      return null;
    if (
      !Array.isArray(art.colors) ||
      art.colors.length !== 5 ||
      !art.colors.every(
        (v: unknown) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v),
      )
    )
      return null;
    const clean = {
      ...initial,
      colors:
        palettes.find((p) => p.join() === art.colors.join()) || art.colors,
    } as Art;
    for (const key of Object.keys(initial) as (keyof Art)[]) {
      if (key === "colors") continue;
      if (
        (key === "ripple" || key === "bands" || key === "background") &&
        art[key] === undefined
      )
        continue;
      const val = art[key];
      if (!Number.isFinite(val)) return null;
      clean[key] = val;
    }
    const {
      style,
      collection,
      texture,
      grainSize,
      x,
      y,
      grain,
      soft,
      flow,
      angle,
      seed,
    } = clean;
    if (
      ![style, collection, texture, grainSize].every(Number.isInteger) ||
      style < 0 ||
      style > 9 ||
      ![0, 1].includes(clean.ripple) ||
      !Number.isInteger(clean.bands) ||
      (clean.bands !== 0 && (clean.bands < 2 || clean.bands > 32)) ||
      !Number.isInteger(clean.background) ||
      clean.background < -1 ||
      clean.background > 0xffffff ||
      collection < 0 ||
      collection > 2 ||
      texture < 0 ||
      texture > 2 ||
      grainSize < 1 ||
      grainSize > 5 ||
      Math.abs(x) > 0.5 ||
      Math.abs(y) > 0.5 ||
      ![grain, soft, flow].every((v) => v >= 0 && v <= 100) ||
      angle < 0 ||
      angle > 360 ||
      Math.abs(seed) > 1000
    )
      return null;
    if (art.fx !== undefined) clean.fx = extras.parse(art.fx);
    return { art: clean, size };
  } catch {
    return null;
  }
}
export function load(): Scene {
  let shared = null;
  try {
    if (location.hash.startsWith("#g="))
      shared = restore(atob(location.hash.slice(3)));
  } catch {}
  return (
    shared ||
    restore(localStorage.getItem("gdpr-last")) || {
      art: initial,
      size: [1800, 1200],
    }
  );
}
export function frame(art: Art, phase: number): Art {
  const fx = art.fx ?? {};
  if (fx.reverse) phase = -phase;
  const cycle = (((phase / (2 * Math.PI)) % 1) + 1) % 1;
  if (art.style === 9) return { ...art, cycle };
  const strength = (fx.strength ?? 50) / 50;
  if (fx.audio) {
    const p = cycle * fx.audio.length,
      i = Math.floor(p);
    const [bass, mid, high] = fx.audio[i].map(
      (n, j) =>
        (n + (fx.audio![(i + 1) % fx.audio!.length][j] - n) * (p - i)) *
        strength,
    );
    return {
      ...art,
      x: art.x + bass * 0.0015,
      y: art.y - mid * 0.0008,
      grain: Math.min(100, art.grain + high * 0.38),
      flow: Math.min(100, art.flow + bass * 0.45),
    };
  }
  const keys = fx.keys;
  if (keys?.length) {
    const frames = [
      { ...art, at: 0 },
      ...keys.filter((k) => k.at > 0 && k.at < 1).sort((a, b) => a.at - b.at),
      { ...art, at: 1 },
    ];
    const i = frames.findIndex((k) => k.at > cycle);
    const a = frames[i - 1],
      b = frames[i],
      t = (cycle - a.at) / (b.at - a.at);
    const blend =
      fx.curve === "linear"
        ? t
        : fx.curve === "ease-in"
          ? t * t
          : fx.curve === "ease-out"
            ? 1 - (1 - t) ** 2
            : t * t * (3 - 2 * t);
    const mix = (l: number, r: number) => l + (r - l) * blend;
    if ((a.style ?? art.style) !== (b.style ?? art.style)) {
      const source = {
          ...art,
          ...a,
          fx: a === frames[0] ? art.fx : { ...fx, stops: undefined },
        },
        target = {
          ...art,
          ...b,
          fx:
            b === frames[frames.length - 1]
              ? art.fx
              : { ...fx, stops: undefined },
        };
      return { ...source, transition: { target, blend } };
    }
    return {
      ...art,
      style: a.style ?? art.style,
      fx: { ...fx, stops: undefined },
      seed: mix(a.seed ?? art.seed, b.seed ?? art.seed),
      angle: mix(a.angle ?? art.angle, b.angle ?? art.angle),
      x: mix(a.x, b.x),
      y: mix(a.y, b.y),
      soft: mix(a.soft, b.soft),
      flow: mix(a.flow, b.flow),
      grain: mix(a.grain, b.grain),
      colors: a.colors.map(
        (c, j) =>
          "#" +
          [1, 3, 5]
            .map((k) =>
              Math.round(
                mix(
                  parseInt(c.slice(k, k + 2), 16),
                  parseInt(b.colors[j].slice(k, k + 2), 16),
                ),
              )
                .toString(16)
                .padStart(2, "0"),
            )
            .join(""),
      ),
    };
  }
  const pulse = Math.sin(phase) * strength;
  switch (fx.motion) {
    case 1:
      return {
        ...art,
        soft: Math.max(0, Math.min(100, art.soft + 18 * pulse)),
        y: art.y + 0.025 * pulse,
      };
    case 2:
      return {
        ...art,
        x: art.x + 0.14 * pulse,
        y: art.y + 0.075 * Math.sin(phase * 2) * strength,
      };
    case 3:
      return {
        ...art,
        seed: art.seed + 0.85 * pulse,
        angle: art.angle + 30 * pulse,
        x: art.x + 0.05 * pulse,
      };
    case 4:
      return {
        ...art,
        flow: Math.max(0, Math.min(100, art.flow + 25 * pulse)),
        x: art.x + 0.07 * pulse,
      };
  }
  return {
    ...art,
    seed: art.seed + 0.35 * pulse,
    x: art.x + 0.1 * pulse,
    y: art.y + 0.065 * strength * (1 - Math.cos(phase)),
    angle: art.angle + 18 * pulse,
  };
}
export function harmony(hex: string, kind: number) {
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    delta = hi - lo;
  const hue = delta
    ? 60 *
      (hi === r
        ? (g - b) / delta
        : hi === g
          ? 2 + (b - r) / delta
          : 4 + (r - g) / delta)
    : 210;
  return [
    [-40, -20, 0, 20, 40],
    [180, 160, 0, 20, 190],
    [0, 0, 0, 0, 0],
    [-120, -120, 0, 120, 120],
    [-150, -15, 0, 15, 150],
  ][kind].map((offset, i) => {
    const l = [0.89, 0.7, 0.38, 0.56, 0.8][i],
      a = Math.min(l, 1 - l) * Math.min(0.86, 0.42 + delta);
    return (
      "#" +
      [0, 8, 4]
        .map((n) => {
          const k = (n + (hue + 720 + offset) / 30) % 12;
          return Math.round(
            255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))),
          )
            .toString(16)
            .padStart(2, "0");
        })
        .join("")
    );
  });
}
export async function extract(file: File) {
  const img = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0, 64, 64);
  img.close();
  const d = ctx.getImageData(0, 0, 64, 64).data;
  const points: number[][] = [];
  for (let i = 0; i < d.length; i += 4)
    if (d[i + 3] > 128) points.push([d[i], d[i + 1], d[i + 2]]);
  if (!points.length) throw Error();
  const light = (v: number[]) => v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
  points.sort((a, b) => light(b) - light(a));
  let centers = [0.04, 0.25, 0.5, 0.75, 0.96].map(
    (f) => points[Math.floor(points.length * f)],
  );
  for (let j = 0; j < 10; j++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (const p of points) {
      let best = Infinity,
        idx = 0;
      centers.forEach((v, i) => {
        const dist =
          (v[0] - p[0]) ** 2 + (v[1] - p[1]) ** 2 + (v[2] - p[2]) ** 2;
        if (dist < best) {
          best = dist;
          idx = i;
        }
      });
      p.forEach((v, i) => (sums[idx][i] += v));
      sums[idx][3]++;
    }
    centers = sums.map((v, i) =>
      v[3] ? v.slice(0, 3).map((n) => n / v[3]) : centers[i],
    );
  }
  centers.sort((a, b) => light(b) - light(a));
  return [0, 2, 4, 3, 1].map(
    (i) =>
      "#" +
      centers[i]
        .map((n) => Math.round(n).toString(16).padStart(2, "0"))
        .join(""),
  );
}
export async function snapshot(
  art: Art,
  w: number,
  h: number,
  type: string,
  quality: number,
) {
  if (type === "image/png" && w * h >= 16000000) {
    const { canTile, largePng } = await import("./largePng");
    if (canTile(art)) return largePng(art, w, h);
  }
  const c = document.createElement("canvas");
  paint(c, art, w, h);
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (blob) => (blob && blob.type === type ? resolve(blob) : reject()),
      type,
      quality,
    ),
  );
}
export const videoType =
  typeof MediaRecorder !== "undefined"
    ? ["video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t))
    : "";
export async function movie(
  art: Art,
  w: number,
  h: number,
  format = videoType,
  fps = 24,
  signal?: AbortSignal,
) {
  const c = document.createElement("canvas");
  const scale = 960 / Math.max(w, h);
  const width = Math.max(2, 2 * Math.round((w * scale) / 2)),
    height = Math.max(2, 2 * Math.round((h * scale) / 2));
  function draw(time: number) {
    paint(
      c,
      frame(art, (time * Math.PI) / (500 * (art.fx?.duration ?? 6))),
      width,
      height,
      undefined,
      144,
    );
  }
  draw(0);
  const stream = c.captureStream(fps);
  try {
    const recorder = new MediaRecorder(stream, {
      mimeType: format,
      videoBitsPerSecond: 6000000,
    });
    const chunks: Blob[] = [];
    return await new Promise<Blob>((resolve, reject) => {
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => resolve(new Blob(chunks, { type: format }));
      recorder.onerror = reject;
      signal?.addEventListener(
        "abort",
        () => {
          if (recorder.state === "recording") recorder.stop();
          reject(new DOMException("Cancelled", "AbortError"));
        },
        { once: true },
      );
      recorder.start();
      const start = performance.now();
      const tick = () => {
        if (recorder.state !== "recording") return;
        const elapsed = performance.now() - start;
        if (elapsed >= (art.fx?.duration ?? 6) * 1000) {
          recorder.stop();
          return;
        }
        draw(elapsed);
        requestAnimationFrame(tick);
      };
      tick();
    });
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}
export async function imageMesh(file: File) {
  const img = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0, 64, 64);
  img.close();
  const data = ctx.getImageData(0, 0, 64, 64).data;
  const samples: number[][] = [];
  for (let i = 0; i < 4096; i++)
    if (data[4 * i + 3] > 128)
      samples.push([
        data[i * 4],
        data[i * 4 + 1],
        data[i * 4 + 2],
        (i % 64) * 3,
        Math.floor(i / 64) * 3,
      ]);
  if (!samples.length) throw Error();
  let centers = [0.1, 0.25, 0.5, 0.7, 0.9].map(
    (v) => samples[Math.floor(samples.length * v)],
  );
  const radii = centers.map(() => 0.29);
  for (let pass = 0; pass < 10; pass++) {
    const sums = centers.map(() => [0, 0, 0, 0, 0, 0, 0]);
    for (const s of samples) {
      let best = Infinity,
        j = 0;
      centers.forEach((c, i) => {
        const d = s.reduce((sum, v, k) => sum + (v - c[k]) ** 2, 0);
        if (d < best) {
          best = d;
          j = i;
        }
      });
      s.forEach((v, i) => (sums[j][i] += v));
      sums[j][5]++;
      sums[j][6] += (s[3] - centers[j][3]) ** 2 + (s[4] - centers[j][4]) ** 2;
    }
    sums.forEach((v, i) => {
      if (v[5])
        radii[i] = Math.min(
          0.7,
          Math.max(0.12, (1.55 * Math.sqrt(v[6] / v[5])) / 189),
        );
    });
    centers = sums.map((v, i) =>
      v[5] ? v.slice(0, 5).map((n) => n / v[5]) : centers[i],
    );
  }
  return {
    colors: centers.map(
      (c) =>
        "#" +
        c
          .slice(0, 3)
          .map((v) => Math.round(v).toString(16).padStart(2, "0"))
          .join(""),
    ),
    points: centers.map((c, i) => ({
      x: c[3] / 189,
      y: c[4] / 189,
      r: radii[i],
      power: 1,
    })),
  };
}
