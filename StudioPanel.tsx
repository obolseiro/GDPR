import { RotateCcw } from "lucide-react";
import { saveFile } from "./outputs";
import { analyze } from "./sound";
import { useEffect, useRef, useState } from "react";
import { paint, type Art } from "./render";
import { defaults, type Extras } from "./model";
import { frame, snapshot } from "./studio";
import { hex, rgb } from "./finish";
import { ColorPicker } from "./ColorPicker";
import { converter, formatHex } from "culori";

type Props = {
  art: Art;
  size: number[];
  english: boolean;
  page: string;
  history: Art[];
  update: (patch: Partial<Art>, key?: string) => void;
  done: () => void;
  resetGroup: () => void;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const resample = (values: string[]) =>
  Array.from({ length: 5 }, (_, j) => {
    const p = (j * (values.length - 1)) / 4,
      i = Math.floor(p);
    return hex(
      rgb(values[i]).map(
        (v, k) => v + (rgb(values[i + 1] ?? values[i])[k] - v) * (p - i),
      ),
    );
  });
function luminosity(rgb: number[]) {
  const [r, g, b] = rgb.map((v) =>
    v / 255 <= 0.04045 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function StudioPanel({
  art,
  size,
  english,
  page,
  history,
  update,
  done,
  resetGroup,
}: Props) {
  const t = (pt: string, en: string) => (english ? en : pt);
  const fx = art.fx ?? {};
  const set = (values: Extras, key = "") =>
    update({ fx: { ...fx, ...values } }, key);
  const preview = useRef<HTMLCanvasElement>(null);
  const [active, select] = useState(0),
    [edit, pick] = useState(-1);
  const [time, seek] = useState(0),
    [running, play] = useState(false);
  const [suggestion, suggest] = useState("#000000");
  const [ratio, contrast] = useState("");
  const [saved, save] = useState<Record<string, string[]>>(() => {
    try {
      return JSON.parse(localStorage.getItem("gdpr-swatches") || "{}") ?? {};
    } catch {
      return {};
    }
  });
  const [name, rename] = useState("");
  const [zoom, magnify] = useState(1);
  const layers = fx.layers ?? [];
  const [audioError, error] = useState("");
  function changeLayer(i: number, patch: Partial<(typeof layers)[number]>) {
    set(
      { layers: layers.map((l, j) => (i === j ? { ...l, ...patch } : l)) },
      "layer" + i,
    );
  }
  const duration = fx.duration ?? 6;
  const points = fx.points ?? defaults;
  const node = points[active];
  const colors = fx.stops ?? art.colors;
  const mesh = page === "mesh",
    motion = page === "motion";
  const [width, height] = size;
  const scale =
    page === "inspect" && zoom === 0 ? 1 : Math.min(740 / width, 520 / height);
  const w = Math.max(1, Math.round(width * scale)),
    h = Math.max(1, Math.round(height * scale));
  useEffect(() => {
    if (!running) return;
    const start = performance.now() - time * duration * 1000;
    const timer = setInterval(
      () => seek(((performance.now() - start) / (duration * 1000)) % 1),
      33,
    );
    return () => clearInterval(timer);
  }, [running, duration]);
  useEffect(() => {
    const canvas = preview.current;
    if (!canvas) return;
    const value = motion ? frame(art, 2 * Math.PI * time) : art;
    paint(canvas, value, w, h, undefined, running ? 110 : 220);
    if (page === "type") {
      const ctx = canvas.getContext("2d")!;
      paint(canvas, { ...art, fx: { ...fx, text: "" } }, w, h, undefined, 150);
      const data = ctx.getImageData(0, 0, w, h).data;
      const l = luminosity(rgb(fx.ink ?? "#ffffff"));
      let min = 21,
        black = 21,
        white = 21;
      const size = (h * (fx.fontSize ?? 12)) / 100;
      const lines = (fx.text ?? "").split("\n");
      ctx.font =
        (fx.weight ?? "600") + " " + size + "px " + (fx.font ?? "system-ui");
      ctx.letterSpacing = (size * (fx.spacing ?? 0)) / 100 + "px";
      const tw = Math.min(
        w * 0.96,
        Math.max(...lines.map((v) => ctx.measureText(v).width)),
      );
      const tx =
        ((fx.textX ?? 50) * w) / 100 -
        (fx.align === "left" ? 0 : fx.align === "right" ? tw : tw / 2);
      const ty = ((fx.textY ?? 50) * h) / 100;
      let samples = 0;
      for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % w,
          y = Math.floor(i / 4 / w);
        if (
          fx.text &&
          (x < tx ||
            x > tx + tw ||
            Math.abs(y - ty) > size * 0.58 * lines.length)
        )
          continue;
        samples++;
        const v = luminosity([data[i], data[i + 1], data[i + 2]]);
        black = Math.min(black, (v + 0.05) / 0.05);
        white = Math.min(white, 1.05 / (v + 0.05));
        min = Math.min(min, (Math.max(l, v) + 0.05) / (Math.min(l, v) + 0.05));
      }
      suggest(black > white ? "#000000" : "#ffffff");
      contrast(samples ? min.toFixed(2) : "—");
      paint(canvas, value, w, h, undefined, 220);
    }
  }, [art, w, h, time, running, page, edit]);
  function range(
    label: string,
    key: keyof Extras,
    min = 0,
    max = 100,
    base = 0,
  ) {
    const value = Number(fx[key] ?? base);
    return (
      <div className="studioRange">
        <span>
          {label}
          <output>
            <button
              className="inlineReset"
              disabled={value === base}
              aria-label={t("Restaurar ", "Reset ") + label}
              title={t("Restaurar ", "Reset ") + label}
              onClick={() => set({ [key]: base })}
            >
              <RotateCcw />
            </button>
            {value}
          </output>
        </span>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          value={value}
          onPointerDown={resetGroup}
          onDoubleClick={() => set({ [key]: base })}
          onChange={(e) => set({ [key]: +e.target.value }, String(key))}
        />
      </div>
    );
  }
  function choice(key: keyof Extras, values: string[], labels = values) {
    return (
      <select
        aria-label={key}
        value={String(fx[key] ?? values[0])}
        onChange={(e) =>
          set({ [key]: key === "motion" ? +e.target.value : e.target.value })
        }
      >
        {values.map((v, i) => (
          <option key={v} value={v}>
            {labels[i]}
          </option>
        ))}
      </select>
    );
  }
  function changeStops(next: string[]) {
    update(
      {
        colors: next.length === 5 ? next : resample(next),
        fx: { ...fx, stops: next.length === 5 ? undefined : next },
        ...(art.style === 9 ? { background: -1 } : {}),
      },
      "colorStops",
    );
  }
  function recolor(value: string) {
    if (page === "type") set({ ink: value });
    else changeStops(colors.map((c, i) => (i === edit ? value : c)));
    pick(-1);
  }
  function move(i: number, x: number, y: number) {
    update(
      {
        style: 2,
        x: 0,
        y: 0,
        fx: {
          ...fx,
          points: points.map((p, j) =>
            i === j ? { ...p, x: clamp(x), y: clamp(y) } : p,
          ),
        },
      },
      "node" + i,
    );
  }
  function editNode(prop: "r" | "power", value: number) {
    set(
      {
        points: points.map((p, i) =>
          active === i ? { ...p, [prop]: value } : p,
        ),
      },
      prop + active,
    );
  }
  const keys = fx.keys ?? [];
  function addKey(value: Art) {
    const at = Math.round(time * 100) / 100;
    const { colors, x, y, soft, flow, grain, style, angle, seed } = value;
    set({
      keys: [
        ...keys.filter((k) => k.at !== at),
        { colors, x, y, soft, flow, grain, style, angle, seed, at },
      ].sort((a, b) => a.at - b.at),
    });
  }
  function store(data: typeof saved) {
    localStorage.setItem("gdpr-swatches", JSON.stringify(data));
    save(data);
  }
  if (edit >= 0)
    return (
      <ColorPicker
        initial={page === "type" ? (fx.ink ?? "#ffffff") : colors[edit]}
        english={english}
        colors={colors}
        preview={(c) => (
          <div style={{ height: 40, background: c, borderRadius: 12 }} />
        )}
        apply={recolor}
      />
    );
  return (
    <>
      <div className="miniStudio">
        <div className="miniScroll">
          <div
            className="miniArt"
            style={{
              width: zoom === 0 ? width : zoom * 100 + "%",
              maxWidth: zoom === 1 ? Math.max(80, (260 * w) / h) : undefined,
            }}
          >
            <canvas ref={preview} />
            {mesh &&
              points.map((p, i) => (
                <button
                  key={i}
                  aria-label={t("Ponto ", "Point ") + (i + 1)}
                  className={"point " + (active === i ? "active" : "")}
                  style={{
                    left: p.x * 100 + "%",
                    top: p.y * 100 + "%",
                    background: art.colors[i],
                  }}
                  onPointerDown={(e) => {
                    select(i);
                    resetGroup();
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onClick={() => select(i)}
                  onPointerMove={(e) => {
                    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                    const rect = preview.current!.getBoundingClientRect();
                    move(
                      i,
                      (e.clientX - rect.left) / rect.width,
                      (e.clientY - rect.top) / rect.height,
                    );
                  }}
                  onKeyDown={(e) => {
                    if (e.key.startsWith("Arrow")) {
                      e.preventDefault();
                      select(i);
                      move(
                        i,
                        p.x +
                          (e.key === "ArrowLeft"
                            ? -0.01
                            : e.key === "ArrowRight"
                              ? 0.01
                              : 0),
                        p.y +
                          (e.key === "ArrowUp"
                            ? -0.01
                            : e.key === "ArrowDown"
                              ? 0.01
                              : 0),
                      );
                    }
                  }}
                />
              ))}
          </div>
        </div>
      </div>
      {page === "inspect" && (
        <>
          <div className="tabs">
            {[1, 2, 4, 8, 0].map((z) => (
              <button
                key={z}
                aria-pressed={zoom === z}
                onClick={() => magnify(z)}
              >
                {z ? z + "×" : "1:1"}
              </button>
            ))}
          </div>
          <small>
            {t(
              "Role para explorar a prévia ampliada. A exportação não muda.",
              "Scroll to pan the enlarged preview. Export stays unchanged.",
            )}
          </small>
        </>
      )}
      {mesh && (
        <>
          <small>
            {t(
              "Arraste um ponto ou use as setas. Clique na cor para editá-la.",
              "Drag a point or use the arrow keys. Click its color to edit.",
            )}
          </small>
          <div className="row">
            <button
              className="browse"
              onClick={() => pick(active)}
              style={{ border: "3px solid " + art.colors[active] }}
            >
              {t("Cor", "Color")} {active + 1}
            </button>
            <button onClick={() => set({ points: defaults })}>
              {t("Restaurar pontos", "Reset points")}
            </button>
          </div>
          {(["r", "power"] as const).map((k, i) => (
            <label key={k}>
              {i ? t("Intensidade", "Intensity") : t("Alcance", "Radius")} ·{" "}
              {Math.round(node[k] * 100)}%
              <input
                type="range"
                min={i ? 10 : 5}
                max={i ? 300 : 100}
                value={Math.round(node[k] * 100)}
                onPointerDown={resetGroup}
                onChange={(e) => editNode(k, +e.target.value / 100)}
              />
            </label>
          ))}
        </>
      )}
      {page === "layers" && (
        <>
          <small>
            {t(
              "Sobreponha até quatro gradientes do histórico. Cada camada usa as cores e a forma base.",
              "Overlay up to four gradients from history. Layers use base colors and shape.",
            )}
          </small>
          <select
            disabled={layers.length >= 4}
            value=""
            onChange={(e) => {
              const { colors, style, grain, flow, soft, seed, x, y, angle } =
                history[+e.target.value];
              set({
                layers: [
                  ...layers,
                  {
                    colors,
                    style,
                    grain,
                    flow,
                    soft,
                    seed,
                    x,
                    y,
                    angle,
                    opacity: 50,
                    blend: "screen",
                    hidden: false,
                  },
                ],
              });
            }}
          >
            <option value="">{t("Adicionar camada", "Add layer")}</option>
            {history.map((a, i) => (
              <option key={i} value={i}>
                #{i + 1} · {a.colors.join(" ")}
              </option>
            ))}
          </select>
          {layers.map((l, i) => (
            <div className="layerItem" key={i}>
              <div
                style={{
                  height: 16,
                  borderRadius: 8,
                  background:
                    "linear-gradient(90deg," + l.colors.join(",") + ")",
                }}
              />
              <div className="row">
                <button onClick={() => changeLayer(i, { hidden: !l.hidden })}>
                  {l.hidden ? t("Mostrar", "Show") : t("Ocultar", "Hide")}
                </button>
                <button
                  disabled={i === 0}
                  onClick={() => {
                    const next = [...layers];
                    next.splice(i - 1, 0, ...next.splice(i, 1));
                    set({ layers: next });
                  }}
                >
                  ↑
                </button>
                <button
                  disabled={layers.length >= 4}
                  onClick={() => set({ layers: [...layers, { ...l }] })}
                >
                  {t("Duplicar", "Duplicate")}
                </button>
                <button
                  aria-label={t("Excluir camada", "Remove layer")}
                  onClick={() => set({ layers: layers.filter((v) => v !== l) })}
                >
                  ×
                </button>
              </div>
              <select
                value={l.blend}
                onChange={(e) =>
                  changeLayer(i, { blend: e.target.value as typeof l.blend })
                }
              >
                {[
                  "source-over",
                  "screen",
                  "multiply",
                  "overlay",
                  "difference",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <label>
                {t("Opacidade", "Opacity")} · {l.opacity}%
                <input
                  type="range"
                  value={l.opacity}
                  onPointerDown={resetGroup}
                  onChange={(e) => changeLayer(i, { opacity: +e.target.value })}
                />
              </label>
            </div>
          ))}
        </>
      )}
      {page === "effects" && (
        <>
          {range(t("Vidro", "Glass"), "glass")}
          {!!fx.glass && (
            <>
              {range(t("Desfoque", "Blur"), "blur", 0, 100, 40)}
              {range(
                t("Opacidade do vidro", "Glass opacity"),
                "opacity",
                0,
                100,
                100,
              )}
            </>
          )}
          {range(t("Aberração cromática", "Chromatic aberration"), "fringe")}
          {!!fx.fringe && (
            <>
              {range(t("Direção (°)", "Direction (°)"), "direction", 0, 360, 0)}
            </>
          )}
          {range("Dithering", "dither")}
          {!!fx.dither && (
            <>
              {range(t("Tamanho do pixel", "Pixel size"), "pixel", 1, 20, 3)}
              {range(t("Níveis", "Levels"), "steps", 2, 32, 6)}
            </>
          )}
          {range(t("Vazamento de luz", "Light leak"), "leak")}
          {!!fx.leak && (
            <>
              {range(t("Luz X", "Light X"), "lightX", 0, 100, 4)}
              {range(t("Luz Y", "Light Y"), "lightY", 0, 100, 74)}
              {range(t("Alcance", "Reach"), "reach", 1, 100, 78)}
              {range(t("Calor", "Warmth"), "warmth", 0, 100, 100)}
            </>
          )}
          {range(t("Metal líquido", "Liquid metal"), "metal")}
          {!!fx.metal && (
            <>
              {range(t("Relevo", "Relief"), "relief", 0, 100, 50)}
              {range(
                t("Iridescência", "Iridescence"),
                "iridescence",
                0,
                100,
                0,
              )}
            </>
          )}
          <label className="checkLine">
            <input
              type="checkbox"
              checked={!!fx.mono}
              onChange={(e) => set({ mono: e.target.checked })}
            />
            {t("Monocromático", "Monochrome")}
          </label>
          <button
            onClick={() =>
              set({
                blur: undefined,
                opacity: undefined,
                direction: undefined,
                pixel: undefined,
                steps: undefined,
                lightX: undefined,
                lightY: undefined,
                reach: undefined,
                warmth: undefined,
                relief: undefined,
                iridescence: undefined,
                glass: 0,
                fringe: 0,
                dither: 0,
                leak: 0,
                metal: 0,
                mono: false,
              })
            }
          >
            {t("Limpar efeitos", "Clear effects")}
          </button>
        </>
      )}
      {page === "grade" && (
        <>
          {range(t("Temperatura", "Temperature"), "temperature", -100)}
          {range(t("Exposição", "Exposure"), "exposure", -100)}
          {range(t("Contraste", "Contrast"), "contrast", -100)}
          {range(t("Saturação", "Saturation"), "saturation", -100)}
          <div className="toneCompare">
            {[-48, 48].map((exposure) => (
              <button
                key={exposure}
                aria-pressed={fx.exposure === exposure}
                onClick={() => set({ exposure })}
              >
                <canvas
                  ref={(el) => {
                    if (el)
                      paint(
                        el,
                        { ...art, fx: { ...fx, exposure } },
                        Math.min(w, 320),
                        Math.max(1, Math.round((h * Math.min(w, 320)) / w)),
                        undefined,
                        144,
                      );
                  }}
                />
                {exposure < 0 ? t("Escuro", "Dark") : t("Claro", "Light")}
              </button>
            ))}
          </div>
          <button
            className="browse"
            onClick={() =>
              set({ exposure: 0, temperature: 0, saturation: 0, contrast: 0 })
            }
          >
            {t("Restaurar correção", "Reset grading")}
          </button>
        </>
      )}
      {page === "type" && (
        <>
          <textarea
            maxLength={240}
            placeholder={t("Digite seu texto", "Enter text")}
            value={fx.text ?? ""}
            onChange={(e) => set({ text: e.target.value }, "type")}
          />
          <div className="row">
            <button
              className="browse"
              style={{ borderLeft: "18px solid " + (fx.ink ?? "#fff") }}
              onClick={() => pick(0)}
            >
              {t("Cor", "Color")}
            </button>
            <small>
              {t("Contraste estimado", "Estimated contrast")} · {ratio}:1
            </small>
          </div>
          <button className="browse" onClick={() => set({ ink: suggestion })}>
            {t("Sugerir cor", "Suggested color")} · {suggestion}
          </button>
          {choice("font", ["system-ui", "Georgia", "monospace"])}
          {choice("weight", ["600", "400", "800"])}
          {choice(
            "align",
            ["center", "left", "right"],
            english
              ? ["Center", "Left", "Right"]
              : ["Centro", "Esquerda", "Direita"],
          )}
          {range(t("Tamanho", "Size"), "fontSize", 2, 30, 12)}
          {range(t("Espaçamento", "Spacing"), "spacing", -5, 25)}
          {range("X", "textX", 0, 100, 50)}
          {range("Y", "textY", 0, 100, 50)}
        </>
      )}
      {page === "stops" && (
        <>
          <small>
            {t(
              "De 2 a 12 tons. Estilos de cinco pontos usam uma amostra da escala.",
              "2–12 colors. Five-point styles sample the scale.",
            )}
          </small>
          {colors.map((c, i) => (
            <div
              className="stopLine"
              key={i}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("text/plain", String(i))
              }
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const j = +e.dataTransfer.getData("text/plain");
                if (!Number.isInteger(j) || !colors[j]) return;
                const next = [...colors];
                next.splice(i, 0, ...next.splice(j, 1));
                changeStops(next);
              }}
            >
              <button onClick={() => pick(i)}>
                <i style={{ background: c }} />
                {c}
              </button>
              <button
                disabled={!i}
                aria-label={t("Subir", "Move up")}
                onClick={() => {
                  const next = [...colors];
                  next.splice(i - 1, 0, ...next.splice(i, 1));
                  changeStops(next);
                }}
              >
                ↑
              </button>
              <button
                disabled={colors.length === 2}
                aria-label={t("Excluir", "Remove")}
                onClick={() => changeStops(colors.filter((_, j) => i !== j))}
              >
                ×
              </button>
            </div>
          ))}
          <button
            disabled={colors.length >= 12}
            onClick={() => changeStops([...colors, art.colors[0]])}
          >
            + {t("Adicionar cor", "Add color")}
          </button>
          <button
            onClick={() => {
              const lch = converter("oklch")(colors[0])!;
              const angle = Math.random() * 360;
              changeStops(
                colors.map((_, i) =>
                  formatHex({
                    ...lch,
                    h: angle + i * 32,
                    l: 0.35 + (0.52 * i) / (colors.length - 1),
                    c: 0.12,
                  }),
                ),
              );
            }}
          >
            {t("Nova harmonia", "New harmony")}
          </button>
          <input
            className="search"
            placeholder={t("Nome da paleta", "Palette name")}
            maxLength={40}
            value={name}
            onChange={(e) => rename(e.target.value)}
          />
          <button
            disabled={!name.trim()}
            onClick={() => {
              store({ ...saved, [name.trim()]: colors });
              rename("");
            }}
          >
            {t("Salvar paleta", "Save palette")}
          </button>
          {Object.entries(saved).map(([key, c]) => (
            <div key={key} className="row">
              <button onClick={() => changeStops(c)}>{key}</button>
              <button
                aria-label={t("Excluir", "Delete")}
                onClick={() => {
                  const copy = { ...saved };
                  delete copy[key];
                  store(copy);
                }}
              >
                ×
              </button>
            </div>
          ))}
        </>
      )}
      {motion && (
        <>
          <div className="row">
            <button className="browse" onClick={() => play(!running)}>
              {running ? t("Pausar", "Pause") : t("Reproduzir", "Play")}
            </button>
            <small>
              {(duration * time).toFixed(2)} / {duration}s
            </small>
          </div>
          <input
            type="range"
            aria-label="Timeline"
            min="0"
            max="100"
            value={time * 100}
            onChange={(e) => {
              play(false);
              seek(+e.target.value / 100);
            }}
          />
          <button
            className="browse"
            onClick={async () => {
              play(false);
              const image = await snapshot(
                frame(art, 2 * Math.PI * time),
                width,
                height,
                "image/png",
                1,
              );
              saveFile(image, "gdpr-frame-" + Math.round(time * 100) + ".png");
            }}
          >
            {t("Baixar este quadro", "Download this frame")}
          </button>
          {range(t("Duração (s)", "Duration (s)"), "duration", 2, 30, 6)}
          <label className="checkLine">
            <input
              type="checkbox"
              checked={!!fx.reverse}
              onChange={(e) => set({ reverse: e.target.checked })}
            />
            {t("Inverter sentido", "Reverse")}
          </label>
          {art.style === 9 ? (
            <small>
              {t(
                "Cores em ciclo. As cápsulas ficam imóveis.",
                "Colors cycle through stationary capsules.",
              )}
            </small>
          ) : (
            <>
              <label className="checkLine">
                <input
                  type="checkbox"
                  checked={!!fx.reactive}
                  onChange={(e) => set({ reactive: e.target.checked })}
                />
                {t("Reagir ao ponteiro na prévia", "Follow pointer in preview")}
              </label>
              {!!fx.reactive &&
                range(t("Inércia", "Inertia"), "inertia", 0, 100, 60)}
              <label className="audioFile">
                {t("Analisar áudio local", "Analyze local audio")}
                <input
                  type="file"
                  accept="audio/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    error("");
                    try {
                      set({ audio: await analyze(file, duration) });
                    } catch {
                      error(
                        t(
                          "Use um áudio de até 32 MB.",
                          "Use audio up to 32 MB.",
                        ),
                      );
                    }
                  }}
                />
              </label>
              {audioError}
              {fx.audio && (
                <>
                  <small>
                    {t(
                      "A energia dos graves, médios e agudos controla o movimento e o ruído. Só a curva é salva. O vídeo sai sem som.",
                      "Bass, mid and treble drive motion and grain. Only the envelope is saved. Video is silent.",
                    )}
                  </small>
                  <button onClick={() => set({ audio: undefined })}>
                    {t("Remover áudio", "Remove audio")}
                  </button>
                </>
              )}
              {!keys.length && !fx.audio && (
                <>
                  {choice(
                    "motion",
                    ["0", "1", "2", "3", "4"],
                    english
                      ? ["Float", "Breathe", "Waves", "Liquid", "Pulse"]
                      : ["Flutuar", "Respirar", "Ondas", "Líquido", "Pulsar"],
                  )}
                  {range(t("Amplitude", "Amplitude"), "strength", 0, 100, 50)}
                </>
              )}
              <small>
                {t(
                  "Para criar uma transição, escolha um instante entre 1 e 99% e adicione uma edição anterior. O início e o fim usam a arte atual.",
                  "Pick a time from 1 to 99% and add an earlier edit. The current design starts and ends the loop.",
                )}
              </small>
              {!!keys.length &&
                choice(
                  "curve",
                  ["smooth", "linear", "ease-in", "ease-out"],
                  english
                    ? ["Smooth", "Linear", "Accelerate", "Decelerate"]
                    : ["Suave", "Linear", "Acelerar", "Desacelerar"],
                )}
              {fx.audio &&
                range(
                  t("Sensibilidade", "Sensitivity"),
                  "strength",
                  0,
                  100,
                  50,
                )}
              {history.length > 1 ? (
                <select
                  value=""
                  disabled={
                    !!fx.audio ||
                    running ||
                    time <= 0 ||
                    time >= 1 ||
                    keys.length >= 24
                  }
                  onChange={(e) => addKey(history[+e.target.value])}
                >
                  <option value="">
                    {t("Adicionar quadro-chave", "Add keyframe")}
                  </option>
                  {history.slice(0, -1).map((a, i) => (
                    <option key={i} value={i}>
                      #{i + 1} · {a.colors.join(" ")}
                    </option>
                  ))}
                </select>
              ) : (
                <small>
                  {t("Faça uma edição primeiro.", "Make an edit first.")}
                </small>
              )}
              {keys.map((k) => (
                <div key={k.at} className="row">
                  <button
                    onClick={() => {
                      play(false);
                      seek(k.at);
                    }}
                  >
                    {Math.round(k.at * 100)}%
                  </button>
                  <button
                    onClick={() => set({ keys: keys.filter((v) => v !== k) })}
                  >
                    {t("Remover", "Remove")}
                  </button>
                </div>
              ))}
            </>
          )}
        </>
      )}
      <button className="apply" onClick={done}>
        {t("Concluir", "Done")}
      </button>
    </>
  );
}
