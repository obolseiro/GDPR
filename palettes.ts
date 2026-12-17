const catalog: [number, string, string, string, string][] = [
  [0, "Orvalho", "Dew", "f3eee3 b5d0df 599ea8 8bb8a1 dce1bd", "#dae9ea"],
  [0, "Macaron", "Macaron", "feece6 f5c2e7 b28fc9 cba6f7 f5e0dc", "#e8ddee"],
  [0, "Damasco", "Apricot", "fff3de f4b8a3 d78889 f1bfa4 f9e2af", "#f5ded0"],
  [0, "Menta", "Mint", "edf4e7 a6e3d1 5a9e90 a6cda6 f4ebc4", "#d7e9de"],
  [
    0,
    "Hortênsia",
    "Hydrangea",
    "eff1ff b4befe 8187c2 89b4df cddff9",
    "#dce1f5",
  ],
  [0, "Argila", "Clay", "f6eee2 d6beab 997b80 c09e98 ebd4be", "#e6d8cc"],
  [1, "Pôr do sol", "Sunset", "fff1c9 ffa688 d85261 f58952 ffd89b", "#ffe1d0"],
  [1, "Lavanda", "Lavender", "f4dcff 929dea 5748ad c997ed ffbacb", "#e3dcfa"],
  [1, "Bosque", "Forest", "f3f7cd b5ce79 356551 6caa83 e0d68b", "#e2e9cf"],
  [
    1,
    "Pitaya",
    "Dragon fruit",
    "fff3e6 f49ac0 a64381 fe9588 ffd3ad",
    "#f9dfe9",
  ],
  [1, "Oceano", "Ocean", "ccdfff 6da5ef 202976 4166ce 99efe7", "#d4e5fa"],
  [1, "Manga", "Mango", "fff9ab ffd36a f07139 fba047 ffe693", "#ffebc4"],
  [2, "Fjord", "Fjord", "88c0d0 5e81ac 242d43 434c5e 8fbcbb", "#111b2a"],
  [2, "Ametista", "Amethyst", "cba6f7 8154a0 1e1e2e 433368 f5c2e7", "#191327"],
  [2, "Vinho", "Wine", "e6aa85 a14e69 301f39 633049 d67874", "#23131e"],
  [2, "Abismo", "Abyss", "94e2d5 298181 122835 164759 76b9a2", "#091d26"],
  [2, "Âmbar", "Amber", "e5b97c 89593f 251f29 533a34 da8955", "#201712"],
  [2, "Eclipse", "Eclipse", "90aafa 404cb2 10152d 222662 7884ed", "#090d22"],
  [0, "Linho", "Linen", "faf4ea e4d4bf b4a385 c8c4a7 f4e2ca", "#e6dfd0"],
  [0, "Sakura", "Sakura", "fff3ef fcc4cb cf708a e8a2ae ffddcf", "#f7dce2"],
  [0, "Glaciar", "Glacier", "f3ffff b6e8f1 6795c5 90bad6 d6eee8", "#daeaf4"],
  [0, "Pistache", "Pistachio", "fff7ce d5e6a4 829b58 a4c588 e9f3d7", "#e6edce"],
  [0, "Glicínia", "Wisteria", "faf4ff decdf8 a692df c8afe1 fbd6eb", "#eae1f7"],
  [0, "Néctar", "Nectar", "fffadb ffe495 efa56e fdc49b fbe8ce", "#f9e7d1"],
  [0, "Concha", "Seashell", "ffedef e3bfbd 988799 b6abbd f7dbcd", "#e8dbdf"],
  [0, "Lagoa", "Lagoon", "e8fffa 98dfde 459fa6 86cec0 f7f5c3", "#d2ebe8"],
  [0, "Algodão", "Cotton", "fff8eb f0cee9 96a6da b4dff4 f3ebff", "#e4e6f5"],
  [0, "Sálvia", "Sage", "f4efe1 b9c4ac 627c70 9ca99b ddd4b8", "#dce3d9"],
  [
    1,
    "Mel e vinho",
    "Honey wine",
    "250416 621a19 b73f27 d88e45 f2c45f",
    "#efe3c8",
  ],
  [1, "Caju", "Cashew", "fff5ae fbb51a e64212 ff7428 ffe466", "#ffe6c1"],
  [1, "Tucano", "Toucan", "101b32 00676b 16bb89 ffcc26 ff603c", "#e0eee5"],
  [1, "Pop", "Pop", "ffafd9 f53099 8723d6 4154f7 41daf5", "#f2def9"],
  [1, "Atlântico", "Atlantic", "d9fcff 22dcef 0054c8 0879ff 89fbce", "#d4f1fa"],
  [1, "Kiwi", "Kiwi", "faff97 c3ee14 238449 54c23b e5fd73", "#eaf3cf"],
  [1, "Cereja", "Cherry", "ffcbcb ff4d63 94002d e31349 ff8a80", "#fce0e3"],
  [1, "Festival", "Festival", "ffda37 ff7645 f92c83 843fff 4bb2ff", "#ffe6df"],
  [1, "Íris", "Iris", "ece4ff b68cff 4615c2 663dff 65d5fa", "#e5e2fc"],
  [1, "Deserto", "Desert", "ffe188 e89144 9f371c c9572b f7b45d", "#f2dcc5"],
  [1, "Caribe", "Caribbean", "feffbf 4eeeb1 007878 00afa9 75ecf3", "#d6f3e9"],
  [2, "Orquídea", "Orchid", "991da9 ae43b4 b461b5 b87ab6 bf94bf", "#200f26"],
  [2, "Carvão", "Charcoal", "c8ced2 555c65 101116 292c35 9099a1", "#16181e"],
  [
    2,
    "Boreal",
    "Northern lights",
    "84ffce 05ae97 091332 1f3971 9693fc",
    "#0b1625",
  ],
  [2, "Obsidiana", "Obsidian", "ff815f b52820 140d13 501625 f24834", "#210e13"],
  [2, "Petróleo", "Petrol", "7ec4df 166580 061622 003a4a 41acaf", "#081921"],
  [2, "Jasmim", "Jasmine", "ffecaf b4894e 171838 463969 aca0de", "#151327"],
  [2, "Neon", "Neon", "fa5df3 8824ce 100729 14269a 1acfff", "#110a22"],
  [2, "Musgo", "Moss", "c6d490 657846 101e1a 243f29 91ae53", "#121d14"],
  [2, "Cacau", "Cocoa", "edcab1 794735 1e1011 482323 b07856", "#231513"],
  [2, "Safira", "Sapphire", "73cbff 1854bf 040c26 102579 498ffa", "#080f24"],
  [2, "Romã", "Pomegranate", "ff91ba b11c56 250920 651440 ed4760", "#210d1a"],
];
export const palettes = catalog.map(([, , , row]) =>
  row.split(" ").map((hex) => "#" + hex),
);
export const ptNames = catalog.map(([, pt]) => pt);
export const enNames = catalog.map(([, , en]) => en);
export const collections = [0, 1, 2].map((group) =>
  palettes.filter((_, i) => catalog[i][0] === group),
);

const backdrops = new Map(
  palettes.map((colors, i) => [colors.join(), catalog[i][4]]),
);
export function capsuleBackdrop(colors: string[]) {
  const preset = backdrops.get(colors.join().toLowerCase());
  if (preset) return preset;
  const channels = [1, 3, 5].map(
    (i) =>
      colors.reduce((sum, c) => sum + parseInt(c.slice(i, i + 2), 16), 0) /
      colors.length,
  );
  const [r, g, b] = channels;
  const brightness = 0.213 * r + 0.715 * g + 0.072 * b;
  const target =
    brightness > 190
      ? 204
      : brightness > 125
        ? 238
        : brightness < 45
          ? 211
          : 29;
  return (
    "#" +
    channels
      .map((c) =>
        Math.round(Math.max(0, Math.min(255, target + (c - brightness) * 0.27)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
