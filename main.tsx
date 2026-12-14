import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeftRight,
  Globe,
  ArrowUpRight,
  Undo2,
  Redo2,
  RotateCcw,
  Download,
  Shuffle,
  Sparkles,
  Dices,
  Maximize,
  ChevronDown,
  Scaling,
  Check,
  X,
  Pipette,
} from "lucide-react";
import { initial, palettes, paint, type Art } from "./render";
import "./style.css";

const ptNames = [
  "Orvalho",
  "Macaron",
  "Damasco",
  "Menta",
  "Hortênsia",
  "Argila",
  "Pôr do sol",
  "Lavanda",
  "Bosque",
  "Pitaya",
  "Oceano",
  "Manga",
  "Fjord",
  "Ametista",
  "Vinho",
  "Abismo",
  "Âmbar",
  "Eclipse",
];
const sizes = [
  [1800, 1200],
  [1500, 500],
  [1920, 1080],
  [1080, 1080],
  [1080, 1920],
  [3840, 2160],
];
const enNames = [
  "Dew",
  "Macaron",
  "Apricot",
  "Mint",
  "Hydrangea",
  "Clay",
  "Sunset",
  "Lavender",
  "Forest",
  "Dragon fruit",
  "Ocean",
  "Mango",
  "Fjord",
  "Amethyst",
  "Wine",
  "Abyss",
  "Amber",
  "Eclipse",
];
function App() {
  const [english, setEnglish] = useState(
    () => localStorage.getItem("gdpr-lang") === "en",
  );
  const names = english ? enNames : ptNames;
  const t = (pt: string, en: string) => (english ? en : pt);
  useEffect(() => {
    document.documentElement.lang = english ? "en" : "pt-BR";
    document.title = english
      ? "GDPR — Gradient generator"
      : "GDPR — Gerador de gradientes";
    localStorage.setItem("gdpr-lang", document.documentElement.lang);
  }, [english]);
  const [history, setHistory] = useState([initial]),
    [index, go] = useState(0);
  const art = history[index];
  const [size, setSize] = useState(sizes[0]),
    [w, h] = size;
  const [full, expand] = useState(false),
    [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const group = useRef("");
  function update(patch: Partial<Art>, key = "") {
    const next = history.slice(
      0,
      index + (key && group.current === key ? 0 : 1),
    );
    next.push({ ...art, ...patch });
    group.current = key;
    setHistory(next);
    go(next.length - 1);
  }
  const start = art.collection * 6;
  const choices = palettes.slice(start, start + 6);
  const seen = useRef(new Set<string[]>());
  function nextColors() {
    seen.current.add(art.colors);
    let pool = choices.filter((p) => !seen.current.has(p));
    if (!pool.length) {
      seen.current = new Set([art.colors]);
      pool = choices.filter((p) => p !== art.colors);
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function randomize() {
    update({
      colors: nextColors(),
      seed: Math.random() * 6.28,
      flow: Math.round(20 + Math.random() * 80),
    });
  }
  useEffect(() => {
    const scale = Math.min(1, 1700 / Math.max(w, h));
    paint(
      canvas.current!,
      art,
      Math.max(1, Math.round(w * scale)),
      Math.max(1, Math.round(h * scale)),
      (color) => document.body.style.setProperty("--glow", color),
    );
  }, [art, w, h]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") expand(false);
      if (dialog.current?.open || e.target instanceof HTMLInputElement) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        group.current = "";
        go(
          Math.max(
            0,
            Math.min(history.length - 1, index + (e.shiftKey ? 1 : -1)),
          ),
        );
        return;
      }
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        if (!e.repeat) randomize();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  async function download() {
    setBusy(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 40));
      const target = document.createElement("canvas");
      paint(target, art, w, h);
      const png = await new Promise<Blob | null>((resolve) =>
        target.toBlob(resolve),
      );
      if (!png) throw Error();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(png);
      a.download = "gdpr-" + w + "x" + h + ".png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch {
      alert(
        t(
          "Não foi possível gerar o PNG. Tente um tamanho menor.",
          "Could not generate the PNG. Try a smaller size.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  const [draft, setDraft] = useState(size.map(String));
  const [thumbnail, setThumbnail] = useState("");
  const [dw, dh] = draft.map(Number);
  const valid = draft.every(
    (v) => Number.isInteger(+v) && +v >= 1 && +v <= 6000,
  );
  function gcd(a: number, b: number): number {
    return b ? gcd(b, a % b) : a;
  }
  const divisor = valid ? gcd(dw, dh) : 1;
  function openSize() {
    const mini = document.createElement("canvas");
    mini.width = mini.height = 100;
    mini.getContext("2d")!.drawImage(canvas.current!, 0, 0, 100, 100);
    setThumbnail(mini.toDataURL());
    setDraft(size.map(String));
    dialog.current?.showModal();
  }
  return (
    <>
      <header>
        <strong
          title={t(
            "Gradientes, Distorção, Paletas e Ruído",
            "Gradients, Distortion, Palettes and Noise",
          )}
        >
          <i />
          GDPR
        </strong>
        <button
          title={t("Desfazer", "Undo")}
          disabled={!index}
          onClick={() => {
            group.current = "";
            go(index - 1);
          }}
        >
          <Undo2 />
        </button>
        <button
          title={t("Refazer", "Redo")}
          disabled={index === history.length - 1}
          onClick={() => {
            group.current = "";
            go(index + 1);
          }}
        >
          <Redo2 />
        </button>
        <span className="line" />
        <button
          title={t("Restaurar gradiente", "Reset gradient")}
          onClick={() => update(initial)}
        >
          <RotateCcw />
        </button>
        <button className="dark" disabled={busy} onClick={download}>
          <Download />
          {busy
            ? t("Gerando…", "Generating…")
            : t("Baixar PNG", "Download PNG")}
        </button>
      </header>
      <main>
        <section>
          <div className={full ? "stage full" : "stage"}>
            <canvas
              ref={canvas}
              style={{
                width: "min(100%, " + (100 * w) / h + "cqh)",
                aspectRatio: w + "/" + h,
              }}
            />
            {full && (
              <button
                title={t("Fechar", "Close")}
                onClick={() => expand(false)}
              >
                <X />
              </button>
            )}
          </div>
          <div className="toolbar">
            <button onClick={openSize}>
              <Scaling />
              {w} × {h} px <ChevronDown size={16} />
            </button>
            <button
              title={t("Ampliar prévia", "Expand preview")}
              onClick={() => expand(true)}
            >
              <Maximize />
            </button>
          </div>
        </section>
        <aside>
          <div className="row">
            <h2>{t("Cores", "Colors")}</h2>
            <div className="actions">
              <button
                title={t("Sortear novas cores", "Pick a new palette")}
                onClick={() => update({ colors: nextColors() })}
              >
                <Sparkles />
                {t("Sortear", "New colors")}
              </button>
              <button
                title={t("Embaralhar cores", "Shuffle colors")}
                onClick={() => {
                  const colors = [...art.colors];
                  for (let i = 4; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [colors[i], colors[j]] = [colors[j], colors[i]];
                  }
                  update({ colors });
                }}
              >
                <Shuffle />
              </button>
            </div>
          </div>
          <div className="colors">
            {art.colors.map((color, i) => (
              <label key={i} style={{ background: color }} title={color}>
                <Pipette />
                <input
                  type="color"
                  aria-label={t("Cor ", "Color ") + (i + 1)}
                  value={color}
                  onClick={() => (group.current = "")}
                  onChange={(e) =>
                    update(
                      {
                        colors: art.colors.map((c, j) =>
                          i === j ? e.target.value : c,
                        ),
                      },
                      "color" + i,
                    )
                  }
                />
              </label>
            ))}
          </div>
          <div className="row">
            <h2>{t("Paletas", "Palettes")}</h2>
            <small>
              {names[palettes.indexOf(art.colors)] ??
                t("Personalizada", "Custom")}
            </small>
          </div>
          <div className="tabs">
            {[
              t("Suaves", "Soft"),
              t("Vivas", "Vivid"),
              t("Noturnas", "Night"),
            ].map((name, collection) => (
              <button
                key={name}
                aria-pressed={collection === art.collection}
                onClick={() => {
                  if (collection !== art.collection)
                    update({ collection, colors: palettes[collection * 6] });
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="choices">
            {choices.map((colors, i) => (
              <button
                key={i}
                title={names[start + i]}
                aria-pressed={art.colors === colors}
                style={{
                  background:
                    "radial-gradient(ellipse at 70% 90%," +
                    colors[4] +
                    ", transparent 63%),linear-gradient(135deg," +
                    [colors[0], colors[1], colors[2], colors[3]] +
                    ")",
                }}
                onClick={() => update({ colors })}
              >
                {art.colors === colors && <Check />}
              </button>
            ))}
          </div>
          <hr />
          <h2>{t("Ajustes", "Adjustments")}</h2>
          {(
            [
              ["grain", t("Ruído", "Noise")],
              ["soft", t("Suavidade", "Softness")],
              ["flow", t("Distorção", "Distortion")],
            ] as const
          ).map(([key, title]) => (
            <label key={key} className="control">
              <span>{title}</span>
              <small>{art[key]}%</small>
              <input
                type="range"
                style={{
                  background:
                    "linear-gradient(to right,#147bf3 " +
                    art[key] +
                    "%,#e9e9e7 0)",
                }}
                value={art[key]}
                onPointerDown={() => (group.current = "")}
                onChange={(e) => update({ [key]: +e.target.value }, key)}
              />
            </label>
          ))}
          <button className="random" onClick={randomize}>
            <Dices />
            {t("Aleatório", "Randomize")}
            <kbd>{t("Espaço", "Space")}</kbd>
          </button>
        </aside>
      </main>
      <footer>
        <a
          href="https://github.com/obolseiro"
          target="_blank"
          rel="noopener noreferrer"
        >
          @obolseiro <ArrowUpRight />
        </a>
        <button
          onClick={() => setEnglish(!english)}
          title={t("Switch to English", "Mudar para português")}
        >
          <Globe />
          {english ? "Português" : "English"}
        </button>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="sizeTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              e.currentTarget.close();
          }
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) {
              setSize([dw, dh]);
              dialog.current?.close();
            }
          }}
        >
          <div className="row">
            <h2 id="sizeTitle">{t("Tamanho da imagem", "Image size")}</h2>
            <button
              className="close"
              type="button"
              title={t("Fechar", "Close")}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="presets">
            {sizes.map(([x, y], i) => (
              <button
                type="button"
                key={i}
                aria-pressed={dw === x && dh === y}
                onClick={() => setDraft([String(x), String(y)])}
              >
                <span className="mini">
                  <img
                    src={thumbnail || undefined}
                    alt=""
                    style={{
                      width: Math.min(36, (34 * x) / y),
                      height: Math.min(34, (36 * y) / x),
                    }}
                  />
                </span>
                <span>
                  {
                    [
                      t("Paisagem", "Landscape"),
                      "Banner",
                      "Full HD",
                      t("Quadrado", "Square"),
                      "Stories",
                      "4K UHD",
                    ][i]
                  }
                  <small>
                    {x} × {y}
                  </small>
                </span>
                <Check />
              </button>
            ))}
          </div>
          <div className="row custom">
            <b>{t("Dimensões", "Dimensions")}</b>
            <output>
              {valid
                ? Math.max(dw, dh) / divisor > 99
                  ? (dw / dh).toFixed(2).replace(".", english ? "." : ",") +
                    " : 1"
                  : dw / divisor + " : " + dh / divisor
                : t("Use de 1 a 6000 px", "Enter 1 to 6000 px")}
            </output>
          </div>
          <div className="dimensions">
            {[t("Largura", "Width"), t("Altura", "Height")].map((name, i) => (
              <label key={name}>
                {name}
                <span>
                  <input
                    type="number"
                    min="1"
                    max="6000"
                    required
                    inputMode="numeric"
                    value={draft[i]}
                    onChange={(e) =>
                      setDraft(
                        draft.map((v, j) => (i === j ? e.target.value : v)),
                      )
                    }
                  />
                  px
                </span>
              </label>
            ))}
            <button
              type="button"
              title={t("Inverter dimensões", "Swap dimensions")}
              onClick={() => setDraft([draft[1], draft[0]])}
            >
              <ArrowLeftRight />
            </button>
          </div>
          <button disabled={!valid} className="apply">
            {t("Aplicar", "Apply")}
          </button>
        </form>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
