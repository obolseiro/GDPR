import { z } from "zod";
const pct = z.number().min(0).max(100),
  unit = z.number().min(0).max(1);
const hex = z.string().regex(/^#[a-f0-9]{6}$/i);
const correction = z.number().min(-100).max(100);
export const point = z.object({
  x: unit,
  y: unit,
  r: z.number().min(0.05).max(1),
  power: z.number().min(0.1).max(3),
});
export type Point = z.infer<typeof point>;
export const extras = z
  .object({
    audio: z.array(z.array(pct).length(3)).length(120),
    reactive: z.boolean(),
    layers: z
      .array(
        z.object({
          colors: z.array(hex).length(5),
          style: z.number().int().min(0).max(9),
          grain: pct,
          flow: pct,
          soft: pct,
          seed: z.number().min(-1000).max(1000),
          opacity: pct,
          hidden: z.boolean(),
          blend: z.enum([
            "source-over",
            "screen",
            "multiply",
            "overlay",
            "difference",
          ]),
          x: z.number().min(-0.5).max(0.5),
          y: z.number().min(-0.5).max(0.5),
          angle: z.number().min(0).max(360),
        }),
      )
      .max(4),
    curve: z.enum(["smooth", "linear", "ease-in", "ease-out"]),
    duration: z.number().int().min(2).max(30),
    reverse: z.boolean(),
    motion: z.number().int().min(0).max(4),
    strength: pct,
    points: z.array(point).length(5),
    exposure: correction,
    temperature: correction,
    saturation: correction,
    contrast: correction,
    inertia: pct,
    glass: pct,
    blur: z.number().int().min(0).max(100),
    opacity: z.number().int().min(0).max(100),
    direction: z.number().int().min(0).max(360),
    pixel: z.number().int().min(1).max(20),
    steps: z.number().int().min(2).max(32),
    lightX: z.number().int().min(0).max(100),
    lightY: z.number().int().min(0).max(100),
    reach: z.number().int().min(1).max(100),
    warmth: z.number().int().min(0).max(100),
    relief: z.number().int().min(0).max(100),
    iridescence: z.number().int().min(0).max(100),
    fringe: pct,
    dither: pct,
    leak: pct,
    metal: pct,
    mono: z.boolean(),
    alpha: z.boolean(),
    text: z.string().max(240),
    font: z.enum(["system-ui", "Georgia", "monospace"]),
    weight: z.enum(["400", "600", "800"]),
    align: z.enum(["left", "center", "right"]),
    ink: hex,
    fontSize: z.number().min(2).max(30),
    textX: pct,
    textY: pct,
    spacing: z.number().min(-5).max(25),
    stops: z.array(hex).min(2).max(12).optional(),
    keys: z
      .array(
        z.object({
          at: unit,
          style: z.number().int().min(0).max(9).optional(),
          angle: z.number().min(0).max(360).optional(),
          seed: z.number().min(-1000).max(1000).optional(),
          colors: z.array(hex).length(5),
          x: z.number().min(-0.5).max(0.5),
          y: z.number().min(-0.5).max(0.5),
          flow: pct,
          soft: pct,
          grain: pct,
        }),
      )
      .max(24),
  })
  .partial();
export type Extras = z.infer<typeof extras>;
export const defaults: Point[] = Array.from({ length: 5 }, (_, i) => ({
  x: 0.5 + 0.4 * Math.cos(i * 1.257),
  y: 0.5 + 0.38 * Math.sin(i * 1.257),
  r: 0.31,
  power: 1,
}));
export function encodeScene(value: string) {
  return btoa(
    value.replace(
      /[^\x00-\x7f]/g,
      (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
    ),
  );
}
