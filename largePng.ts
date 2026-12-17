import { Zlib } from "fflate";
import { paint, addNoise, type Art } from "./render";
import { drawShapes } from "./shapes";
import { tones } from "./finish";

const crc = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let bit = 0; bit < 8; bit++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
  return i;
});
function chunk(name: string, data: Uint8Array) {
  const result = new Uint8Array(data.length + 12),
    view = new DataView(result.buffer);
  view.setUint32(0, data.length);
  result.set(new TextEncoder().encode(name), 4);
  result.set(data, 8);
  let sum = 0xffffffff;
  for (let i = 4; i < result.length - 4; i++)
    sum = crc[(sum ^ result[i]) & 255] ^ (sum >>> 8);
  view.setUint32(result.length - 4, ~sum);
  return result;
}
export function canTile(art: Art) {
  const f = art.fx;
  return !(
    art.transition ||
    f?.layers?.length ||
    f?.glass ||
    f?.metal ||
    f?.fringe ||
    f?.mono ||
    f?.text ||
    f?.dither ||
    f?.leak
  );
}
export async function largePng(art: Art, w: number, h: number) {
  const header = new Uint8Array(13),
    view = new DataView(header.buffer);
  view.setUint32(0, w);
  view.setUint32(4, h);
  header.set([8, 6], 8);
  const parts: BlobPart[] = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
  ];
  const stream = new Zlib({ level: 1 }, (data) =>
    parts.push(chunk("IDAT", data)),
  );
  const field = document.createElement("canvas"),
    strip = document.createElement("canvas");
  if (art.style < 8) paint(field, { ...art, grain: 0 }, 384, 384);
  const row = w * 4,
    lines = art.grainSize * Math.ceil(128 / art.grainSize);
  strip.width = w;
  strip.height = lines;
  const ctx = strip.getContext("2d", { willReadFrequently: true })!;
  let seed = 12345;
  for (let y = 0; y < h; y += lines) {
    const count = Math.min(h - y, lines);
    ctx.save();
    ctx.translate(0, -y);
    if (art.style >= 8) drawShapes(ctx, art, tones(art), 384, w, h);
    else ctx.drawImage(field, 0, 0, w, h);
    ctx.restore();
    seed = addNoise(ctx, w, count, art, seed);
    const data = ctx.getImageData(0, 0, w, count).data;
    const buffer = new Uint8Array((row + 1) * count);
    for (let j = 0; j < count; j++)
      buffer.set(data.subarray(j * row, (j + 1) * row), j * (row + 1) + 1);
    stream.push(buffer, y + count === h);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  parts.push(chunk("IEND", new Uint8Array()));
  return new Blob(parts, { type: "image/png" });
}
