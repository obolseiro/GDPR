export async function analyze(file: File, seconds: number) {
  if (file.size > 32000000) throw Error();
  const ctx = new AudioContext();
  try {
    const buf = await ctx.decodeAudioData(await file.arrayBuffer());
    const data = buf.getChannelData(0);
    const total = Math.min(data.length, Math.round(buf.sampleRate * seconds));
    const steps = 120,
      bands = Array.from({ length: steps }, () => [0, 0, 0]);
    const bass = 1 - Math.exp((-2 * Math.PI * 180) / buf.sampleRate),
      treble = 1 - Math.exp((-2 * Math.PI * 3000) / buf.sampleRate);
    let low = 0,
      mid = 0;
    for (let i = 0; i < total; i++) {
      const row = bands[Math.floor((i * steps) / (buf.sampleRate * seconds))];
      low += bass * (data[i] - low);
      mid += treble * (data[i] - mid);
      row[0] += low * low;
      row[1] += (mid - low) ** 2;
      row[2] += (data[i] - mid) ** 2;
    }
    const peaks = [0, 1, 2].map((i) =>
      Math.max(0.0001, ...bands.map((b) => b[i])),
    );
    return bands.map((b) =>
      b.map((v, i) => Math.round(100 * Math.sqrt(v / peaks[i]))),
    );
  } finally {
    await ctx.close();
  }
}
