import { ColorPicker } from "./ColorPicker";
import { capsuleBackdrop } from "./palettes";
import { collections, ptNames, enNames } from "./palettes";
import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  History,
  Command,
  Lock,
  LockOpen,
  Link2,
  SlidersHorizontal,
  Layers,
  Play,
  Pause,
  Copy,
  ImagePlus,
  Monitor,
  Palette,
  Calendar,
  Folder,
  Notebook,
  Settings,
  Wifi,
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
import {
  load,
  restore,
  type Scene,
  movie,
  videoType,
  harmony,
  extract,
  snapshot,
  frame,
} from "./studio";
function Thumb({ value, wide = false }: { value: Art; wide?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    paint(ref.current!, value, wide ? 400 : 200, 116, undefined, 80);
  }, [value, wide]);
  return <canvas ref={ref} />;
}

const sizes = [
  [1800, 1200],
  [1500, 500],
  [1920, 1080],
  [1080, 1080],
  [1080, 1920],
  [3840, 2160],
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
  const [boot] = useState(load);
  const [panel, show] = useState("");
  const [query, search] = useState("");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("gdpr-theme") || "auto",
  );
  const [playing, play] = useState(false);
  const [locked, lock] = useState<number[]>([]);
  const [favorites, save] = useState<Scene[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("gdpr-stars") || "[]")
        .map((v: Scene) => restore(JSON.stringify(v)))
        .filter(Boolean);
    } catch {
      return [];
    }
  });
  const [message, say] = useState("");
  const timer = useRef(0);
  const [format, choose] = useState("png");
  const [quality, setQuality] = useState(92);
  const [device, preview] = useState(0);
  const [variants, vary] = useState<Art[]>([]);
  const upload = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; y: number; art: Art } | null>(null);
  const styles = english
    ? [
        "Organic",
        "Aurora",
        "Mesh",
        "Silk",
        "Liquid",
        "Bloom",
        "Linear",
        "Radial",
        "Fluted halo",
        "Capsules",
      ]
    : [
        "Orgânico",
        "Aurora",
        "Malha",
        "Seda",
        "Líquido",
        "Floração",
        "Linear",
        "Radial",
        "Halo estriado",
        "Cápsulas",
      ];
  const [editing, edit] = useState(-1);
  const [returnPanel, backTo] = useState("");
  function pick(index: number) {
    edit(index);
    backTo(panel);
    open("picker");
  }
  const titles: Record<string, string> = {
    picker:
      editing < 0
        ? t("Cor do fundo", "Background color")
        : t("Cor ", "Color ") + (editing + 1),
    catalog: t("Paletas", "Palettes"),
    styles: t("Estilo", "Style"),
    tools: t("Ferramentas", "Tools"),
    library: t("Biblioteca", "Library"),
    variants: t("Variações", "Variations"),
    preview: t("Simular uso", "Mockups"),
    export: t("Exportar", "Export"),
    texture: t("Ajustes avançados", "Advanced settings"),
    color: t("Harmonia de cores", "Color harmony"),
  };
  function notice(s: string) {
    say(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => say(""), 2400);
  }
  function open(name: string) {
    group.current = "";
    search("");
    show(name);
  }
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme:dark)");
    const sync = () =>
      (document.documentElement.dataset.theme =
        theme === "auto" ? (media.matches ? "dark" : "light") : theme);
    sync();
    localStorage.setItem("gdpr-theme", theme);
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [theme]);
  const [history, setHistory] = useState([boot.art]),
    [index, go] = useState(0);
  const art = history[index];
  const [size, setSize] = useState(boot.size),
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
    if (
      patch.colors &&
      locked.length &&
      !key.startsWith("color") &&
      patch !== initial &&
      !("texture" in patch)
    )
      patch = {
        ...patch,
        colors: patch.colors.map((color, i) =>
          locked.includes(i) ? art.colors[i] : color,
        ),
      };
    if (
      art.style === 9 &&
      patch.colors &&
      patch.colors.join() !== art.colors.join() &&
      patch.background === undefined
    )
      patch = { ...patch, background: -1 };
    next.push({ ...art, ...patch });
    if (next.length > 80) next.shift();
    group.current = key;
    setHistory(next);
    go(next.length - 1);
  }
  useEffect(() => {
    function onHash() {
      if (!location.hash.startsWith("#g=")) return;
      const incoming = load();
      setSize(incoming.size);
      update(incoming.art);
      show("");
      lock([]);
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  });
  const categoryNames = [
    t("Suaves", "Soft"),
    t("Vivas", "Vivid"),
    t("Noturnas", "Night"),
  ];
  const category = collections[art.collection];
  const choices = category.slice(0, 6);
  if (category.includes(art.colors) && !choices.includes(art.colors))
    choices[5] = art.colors;
  const paletteName = (colors: string[]) => names[palettes.indexOf(colors)];
  const normalize = (v: string) =>
    v
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const matches = collections.map((group) =>
    group.filter((colors) =>
      normalize(paletteName(colors)).includes(normalize(query.trim())),
    ),
  );
  const halo = art.style === 8;
  const bands = art.bands || (halo ? 16 : 10);
  function stylePatch(style: number) {
    return style >= 8 && style !== art.style
      ? { style, x: 0, y: 0, seed: 0, ripple: 0, bands: 0, background: -1 }
      : { style };
  }
  function loadExample() {
    update({
      ...initial,
      style: art.style,
      collection: halo ? 2 : 1,
      colors: palettes[halo ? 39 : 28],
      grain: halo ? 47 : 5,
      soft: halo ? 64 : 100,
    });
    lock([]);
    setSize(sizes[halo ? 1 : 2]);
    show("");
  }

  const seen = useRef(new Set<string[]>());
  function nextColors() {
    seen.current.add(art.colors);
    let pool = category.filter((p) => !seen.current.has(p));
    if (!pool.length) {
      seen.current = new Set([art.colors]);
      pool = category.filter((p) => p !== art.colors);
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    seen.current.add(picked);
    return picked;
  }
  function randomize() {
    update({
      colors: nextColors(),
      seed: Math.random() * 6.28,
      ...(art.style === 6
        ? { angle: Math.round(Math.random() * 360) }
        : art.style === 7
          ? { x: Math.random() * 0.6 - 0.3, y: Math.random() * 0.6 - 0.3 }
          : {}),
      flow: Math.round(20 + Math.random() * 80),
    });
  }
  useEffect(() => {
    try {
      localStorage.setItem("gdpr-last", JSON.stringify({ art, size: [w, h] }));
    } catch {}
    if (location.hash.startsWith("#g="))
      window.history.replaceState(
        null,
        "",
        location.pathname + location.search,
      );
    const icon =
      document.querySelector<HTMLLinkElement>("link[rel=icon]") ||
      document.createElement("link");
    icon.rel = "icon";
    icon.href =
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><clipPath id="c"><circle cx="16" cy="16" r="16"/></clipPath><g clip-path="url(#c)"><g transform="rotate(-35 16 16)">' +
          art.colors
            .map(
              (color, i) =>
                '<rect x="-6" width="44" height="6" y="' +
                i * 6.5 +
                '" fill="' +
                color +
                '"/>',
            )
            .join("") +
          "</g></g></svg>",
      );
    if (!icon.parentElement) document.head.append(icon);
    const target = canvas.current!;
    target.parentElement
      ?.querySelectorAll(".fadeCanvas")
      .forEach((el) => el.remove());
    const scale = Math.min(1, (playing ? 900 : 1700) / Math.max(w, h));
    const width = Math.max(1, Math.round(w * scale)),
      height = Math.max(1, Math.round(h * scale));
    const animate =
      !playing &&
      !drag.current &&
      !group.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      target.width === width &&
      target.height === height;
    if (animate) {
      const old = target.cloneNode(false) as HTMLCanvasElement;
      old.getContext("2d")!.drawImage(target, 0, 0);
      old.className = "fadeCanvas";
      target.after(old);
      const fade = old.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 460,
        easing: "ease-in-out",
      });
      fade.onfinish = () => old.remove();
    }
    function glow(...colors: string[]) {
      colors.forEach((value, i) =>
        document.body.style.setProperty(
          ["--glow", "--br", "--tl", "--tr"][i],
          value,
        ),
      );
    }
    const startTime = performance.now();
    let raf = 0,
      last = -100;
    function draw(time: number) {
      if (time - last >= 32 || !playing) {
        paint(
          target,
          playing ? frame(art, ((time - startTime) * Math.PI) / 3000) : art,
          width,
          height,
          glow,
          playing || drag.current ? 144 : 384,
        );
        last = time;
      }
      if (playing) raf = requestAnimationFrame(draw);
    }
    draw(startTime);
    return () => cancelAnimationFrame(raf);
  }, [art, w, h, playing]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (panel) return;
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !dialog.current?.open
      ) {
        e.preventDefault();
        open("tools");
        return;
      }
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
  const scene = { art, size };
  const current = JSON.stringify(scene);
  const starred = favorites.findIndex((v) => JSON.stringify(v) === current);
  function toggleStar() {
    const list =
      starred < 0
        ? [scene, ...favorites]
        : favorites.filter((_, i) => i !== starred);
    try {
      localStorage.setItem("gdpr-stars", JSON.stringify(list));
      save(list);
      notice(
        starred < 0
          ? t("Salvo nos favoritos", "Saved to favorites")
          : t("Removido dos favoritos", "Removed from favorites"),
      );
    } catch {
      notice(t("Sem espaço local", "Local storage full"));
    }
  }
  function variations() {
    vary(
      Array.from({ length: 6 }, (_, i) => ({
        ...art,
        seed: (art.seed + (i + 1) * 0.52) % 6.283,
        angle: (art.angle + 30 * (i + 1)) % 360,
        flow: Math.round(Math.random() * 90 + 10),
        x: Math.random() * 0.4 - 0.2,
        y: Math.random() * 0.4 - 0.2,
      })),
    );
    open("variants");
  }
  async function share() {
    const link = location.href.split("#")[0] + "#g=" + btoa(current);
    try {
      await navigator.clipboard.writeText(link);
      notice(t("Link copiado", "Link copied"));
    } catch {
      prompt(t("Copie o link", "Copy link"), link);
    }
  }
  async function download(mode = "png") {
    if (busy) return;
    setBusy(true);
    show("");
    try {
      if (mode === "copy") {
        await navigator.clipboard.write([
          new ClipboardItem({
            "image/png": snapshot(art, w, h, "image/png", 1),
          }),
        ]);
        notice(t("Imagem copiada", "Image copied"));
        return;
      }
      const video = mode === "movie";
      const file = video
        ? await movie(art, w, h)
        : await snapshot(art, w, h, "image/" + mode, quality / 100);
      if (!file.size) throw Error();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = video
        ? "gdpr-loop." + file.type.split("/")[1]
        : "gdpr-" + w + "x" + h + "." + mode;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      notice(t("Download iniciado", "Download started"));
    } catch {
      notice(
        t(
          "Falha ao exportar. Confira o formato e as permissões.",
          "Export failed. Check format and permissions.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  const commands: [string, typeof Heart, () => void][] = [
    [titles.catalog, Layers, () => open("catalog")],
    [titles.styles, Layers, () => open("styles")],
    [titles.variants, Sparkles, variations],
    [titles.library, History, () => open("library")],
    [
      t("Extrair paleta de imagem", "Extract image palette"),
      ImagePlus,
      () => upload.current?.click(),
    ],
    [titles.color, Palette, () => open("color")],
    [titles.texture, SlidersHorizontal, () => open("texture")],
    [titles.preview, Monitor, () => open("preview")],
    [titles.export, Download, () => open("export")],
    [t("Copiar imagem", "Copy image"), Copy, () => download("copy")],
    [t("Compartilhar link", "Share link"), Link2, share],
    [
      starred < 0
        ? t("Favoritar", "Add favorite")
        : t("Desfavoritar", "Remove favorite"),
      Heart,
      toggleStar,
    ],
    [
      playing ? t("Pausar", "Pause") : t("Animar", "Animate"),
      playing ? Pause : Play,
      () => play(!playing),
    ],
    [t("Modo Zen", "Zen mode"), Maximize, () => expand(true)],
    [t("Tamanho da imagem", "Image size"), Scaling, () => openSize()],
    [t("Aleatório", "Randomize"), Dices, randomize],
    [
      t("Restaurar gradiente", "Reset gradient"),
      RotateCcw,
      () => {
        lock([]);
        update(initial);
      },
    ],
  ];
  const results = commands.filter(([name]) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );
  function run(fn: () => void) {
    show("");
    fn();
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
  const automatic = halo ? "#161616" : capsuleBackdrop(art.colors);
  const backdrop =
    art.background < 0
      ? automatic
      : "#" + art.background.toString(16).padStart(6, "0");
  function pickerPatch(value: string): Partial<Art> {
    if (editing < 0)
      return { background: value ? parseInt(value.slice(1), 16) : -1 };
    const colors = art.colors.map((c, i) => (i === editing ? value : c));
    return {
      colors,
      ...(art.style === 9 && colors.join() !== art.colors.join()
        ? { background: -1 }
        : {}),
    };
  }
  const shapeControls = art.style >= 8 && (
    <div className="shapeControls" key={art.style}>
      <label className="countControl">
        {halo ? t("Faixas", "Bands") : t("Cápsulas", "Capsules")}
        <input
          type="range"
          min="2"
          max="32"
          value={bands}
          aria-label={halo ? t("Faixas", "Bands") : t("Cápsulas", "Capsules")}
          title={t(
            "Setas para ajustar · Duplo clique para restaurar",
            "Arrow keys to adjust · Double-click to reset",
          )}
          onDoubleClick={() => update({ bands: 0 })}
          onChange={(e) => update({ bands: +e.target.value }, "bands")}
        />
        <output>{bands}</output>
      </label>
      <button
        className="backdropControl"
        value={backdrop}
        onClick={() => pick(-1)}
      >
        <i style={{ background: backdrop }} />
        {t("Fundo", "Background")}
        {!halo && art.background < 0 && <small>Auto</small>}
      </button>
      {!halo && (
        <div className="alignment">
          {[t("Reta", "Straight"), t("Onda", "Wave")].map((name, ripple) => (
            <button
              key={name}
              aria-pressed={art.ripple === ripple}
              onClick={() => update({ ripple })}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <button className="recenter" onClick={() => update({ x: 0, y: 0 })}>
        {t("Centralizar", "Center")}
      </button>
    </div>
  );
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
          onClick={() => {
            lock([]);
            update(initial);
          }}
        >
          <RotateCcw />
        </button>
        <button
          className="wide"
          title={titles.library}
          onClick={() => open("library")}
        >
          <History />
        </button>
        <button
          className="wide"
          title={t("Compartilhar link", "Share link")}
          onClick={share}
        >
          <Link2 />
        </button>
        <button title={titles.tools + " (⌘ K)"} onClick={() => open("tools")}>
          <Command />
        </button>
        <button className="dark" disabled={busy} onClick={() => download()}>
          {message === t("Download iniciado", "Download started") ? (
            <Check />
          ) : (
            <Download />
          )}
          {busy
            ? t("Gerando…", "Generating…")
            : t("Baixar PNG", "Download PNG")}
        </button>
        <button
          className="moreExport"
          title={titles.export}
          onClick={() => open("export")}
        >
          <ChevronDown />
        </button>
      </header>
      <main>
        <section>
          <div className={full ? "stage full" : "stage"}>
            <canvas
              ref={canvas}
              title={t(
                "Arraste para mover · Duplo clique para centralizar",
                "Drag to move · Double-click to center",
              )}
              onPointerDown={(e) => {
                group.current = "";
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { art, x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d || !e.currentTarget.hasPointerCapture(e.pointerId))
                  return;
                if (
                  group.current !== "drag" &&
                  Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6
                )
                  return;
                const clamp = (v: number) =>
                  Math.abs(v) < 0.018 ? 0 : Math.min(0.5, Math.max(-0.5, v));
                update(
                  {
                    x: clamp(
                      d.art.x + (e.clientX - d.x) / e.currentTarget.clientWidth,
                    ),
                    y: clamp(
                      d.art.y +
                        (e.clientY - d.y) / e.currentTarget.clientHeight,
                    ),
                  },
                  "drag",
                );
              }}
              onLostPointerCapture={() => {
                drag.current = null;
                if (group.current === "drag") {
                  group.current = "";
                  setHistory((prev) =>
                    prev.map((item, i) => (i === index ? { ...item } : item)),
                  );
                }
              }}
              onDoubleClick={() => update({ x: 0, y: 0 })}
              style={{
                width: "min(100%, " + (100 * w) / h + "cqh)",
                aspectRatio: w + "/" + h,
              }}
            />
            {full && (
              <button
                className="zenExit"
                title={t("Fechar", "Close")}
                onClick={() => expand(false)}
              >
                <X />
              </button>
            )}
          </div>
          {panel !== "styles" && !full && shapeControls}
          <div className="toolbar">
            <button onClick={openSize}>
              <Scaling />
              {w} × {h} px <ChevronDown size={16} />
            </button>
            <button title={titles.styles} onClick={() => open("styles")}>
              <Layers />
              <span>{styles[art.style]}</span>
              <ChevronDown />
            </button>
            <div className="dock">
              <button
                title={playing ? t("Pausar", "Pause") : t("Animar", "Animate")}
                onClick={() => play(!playing)}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button title={titles.variants} onClick={variations}>
                <Sparkles />
              </button>
              <button title={titles.preview} onClick={() => open("preview")}>
                <Monitor />
              </button>
              <button title={t("Favoritos", "Favorites")} onClick={toggleStar}>
                <Heart
                  style={
                    starred >= 0 ? { fill: "#f34e69", color: "#f34e69" } : {}
                  }
                />
              </button>
              <button
                title={t("Ampliar prévia", "Expand preview")}
                onClick={() => expand(true)}
              >
                <Maximize />
              </button>
            </div>
          </div>
        </section>
        <aside>
          <div className="row">
            <h2>{t("Cores", "Colors")}</h2>
            <div className="actions">
              <button title={titles.color} onClick={() => open("color")}>
                <Palette />
              </button>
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
                  const available = colors
                    .map((_, i) => i)
                    .filter((i) => !locked.includes(i));
                  for (let i = available.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    const a = available[i],
                      b = available[j];
                    [colors[a], colors[b]] = [colors[b], colors[a]];
                  }
                  update({ colors });
                }}
              >
                <Shuffle />
              </button>
            </div>
          </div>
          <div className="swatches">
            <div className="colors">
              {art.colors.map((color, i) => (
                <button
                  key={i}
                  style={{ background: color }}
                  title={color}
                  value={color}
                  aria-label={t("Cor ", "Color ") + (i + 1)}
                  onClick={() => pick(i)}
                >
                  <Pipette />
                </button>
              ))}
            </div>
            <div className="locks">
              {art.colors.map((_, i) => (
                <button
                  key={i}
                  className={locked.includes(i) ? "pinned" : ""}
                  title={
                    (locked.includes(i)
                      ? t("Destravar ", "Unlock ")
                      : t("Travar ", "Lock ")) +
                    (i + 1)
                  }
                  onClick={() =>
                    lock(
                      locked.includes(i)
                        ? locked.filter((n) => n !== i)
                        : [...locked, i],
                    )
                  }
                >
                  {locked.includes(i) ? <Lock /> : <LockOpen />}
                </button>
              ))}
            </div>
          </div>{" "}
          <div className="row">
            <h2>
              {titles.catalog}{" "}
              <button className="browse" onClick={() => open("catalog")}>
                {t("Ver todas", "View all")} · {palettes.length}
              </button>
            </h2>
            <small>
              {names[palettes.indexOf(art.colors)] ??
                t("Personalizada", "Custom")}
            </small>
          </div>
          <div className="tabs">
            {categoryNames.map((name, collection) => (
              <button
                key={name}
                aria-pressed={collection === art.collection}
                onClick={() => {
                  if (collection !== art.collection)
                    update({ collection, colors: collections[collection][0] });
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
                title={paletteName(colors)}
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
          <div className="row">
            <h2>{t("Ajustes", "Adjustments")}</h2>
            <button title={titles.texture} onClick={() => open("texture")}>
              <SlidersHorizontal />
            </button>
          </div>
          {(
            [
              ["grain", t("Ruído", "Noise")],
              [
                "soft",
                art.style === 9
                  ? t("Arredondamento", "Roundness")
                  : t("Suavidade", "Softness"),
              ],
              [
                "flow",
                halo
                  ? t("Refração", "Refraction")
                  : art.style === 9
                    ? t("Sobreposição", "Overlap")
                    : t("Distorção", "Distortion"),
              ],
            ] as const
          ).map(([key, title]) => (
            <label key={key} className="control">
              <span>{title}</span>
              <small>
                <input
                  aria-label={title + " %"}
                  type="number"
                  min="0"
                  max="100"
                  value={art[key]}
                  onFocus={(e) => {
                    group.current = "";
                    e.target.select();
                  }}
                  onChange={(e) =>
                    update(
                      { [key]: Math.max(0, Math.min(100, +e.target.value)) },
                      key,
                    )
                  }
                />
                %
              </small>
              <input
                aria-label={title}
                title={t(
                  "Duplo clique para restaurar",
                  "Double-click to reset",
                )}
                type="range"
                onDoubleClick={() => update({ [key]: initial[key] })}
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
      <input
        hidden
        ref={upload}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file)
            try {
              const colors = await extract(file);
              update({ colors });
              notice(t("Paleta extraída", "Palette extracted"));
            } catch {
              notice(t("Imagem inválida", "Invalid image"));
            }
        }}
      />
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      {panel && (
        <dialog
          className="studio"
          aria-labelledby="toolTitle"
          ref={(node) => {
            if (node && !node.open) {
              node.showModal();
              node.querySelector<HTMLInputElement>(".search")?.focus();
            }
          }}
          onCancel={() => show(panel === "picker" ? returnPanel : "")}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              const r = e.currentTarget.getBoundingClientRect();
              if (
                e.clientX < r.left ||
                e.clientX > r.right ||
                e.clientY < r.top ||
                e.clientY > r.bottom
              )
                show(panel === "picker" ? returnPanel : "");
            }
          }}
        >
          <div className="row">
            <h2 id="toolTitle">{titles[panel]}</h2>
            <button
              className="close"
              title={t("Fechar", "Close")}
              onClick={() => show(panel === "picker" ? returnPanel : "")}
            >
              <X />
            </button>
          </div>
          <div className="sheet" key={panel}>
            {panel === "picker" && (
              <ColorPicker
                initial={editing < 0 ? backdrop : art.colors[editing]}
                automatic={editing < 0 ? automatic : undefined}
                colors={art.colors}
                english={english}
                preview={(value) => (
                  <Thumb wide value={{ ...art, ...pickerPatch(value) }} />
                )}
                apply={(value) => {
                  update(pickerPatch(value), "color" + editing);
                  show(returnPanel);
                }}
              />
            )}
            {panel === "tools" && (
              <>
                <input
                  className="search"
                  placeholder={t("Buscar comando…", "Search commands…")}
                  value={query}
                  ref={(node) => {
                    if (
                      node &&
                      node.closest("dialog")?.open &&
                      document.activeElement === document.body
                    )
                      node.focus();
                  }}
                  onChange={(e) => search(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && results.length) run(results[0][2]);
                  }}
                />
                <div className="tabs">
                  {[
                    t("Sistema", "System"),
                    t("Claro", "Light"),
                    t("Escuro", "Dark"),
                  ].map((v, i) => (
                    <button
                      key={v}
                      aria-pressed={theme === ["auto", "light", "dark"][i]}
                      onClick={() => setTheme(["auto", "light", "dark"][i])}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div className="commands">
                  {results.map(([title, Icon, fn]) => (
                    <button key={title} onClick={() => run(fn)}>
                      <Icon />
                      {title}
                    </button>
                  ))}
                  {!results.length && (
                    <small>{t("Nenhum comando", "No commands found")}</small>
                  )}
                </div>
              </>
            )}
            {panel === "catalog" && (
              <>
                <input
                  type="search"
                  className="search"
                  placeholder={t("Buscar paleta…", "Search palettes…")}
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {matches.map(
                  (group, collection) =>
                    group.length > 0 && (
                      <section key={collection}>
                        <h3>
                          {categoryNames[collection]} · {group.length}
                        </h3>
                        <div className="gallery paletteGrid">
                          {group.map((colors) => (
                            <button
                              key={paletteName(colors)}
                              aria-pressed={colors === art.colors}
                              className={
                                colors === art.colors ? "selected" : ""
                              }
                              onClick={() => {
                                update({ collection, colors });
                                show("");
                              }}
                            >
                              <span>
                                {colors.map((color) => (
                                  <i
                                    key={color}
                                    style={{ background: color }}
                                  />
                                ))}
                              </span>
                              {paletteName(colors)}
                            </button>
                          ))}
                        </div>
                      </section>
                    ),
                )}
                {matches.every((group) => !group.length) && (
                  <small>
                    {t("Nenhuma paleta encontrada", "No palettes found")}
                  </small>
                )}
              </>
            )}
            {panel === "styles" && (
              <>
                {shapeControls}
                {art.style >= 8 && (
                  <button className="browse" onClick={loadExample}>
                    {t("Usar modelo", "Load preset")} · {halo ? "3:1" : "16:9"}
                  </button>
                )}
                <div className="gallery">
                  {[8, 9, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                    const name = styles[i];
                    return (
                      <button
                        key={name}
                        className={i === art.style ? "selected" : ""}
                        onClick={() => update(stylePatch(i))}
                      >
                        <Thumb value={{ ...art, ...stylePatch(i) }} />
                        {name}
                      </button>
                    );
                  })}
                </div>
                {art.style === 6 && (
                  <label>
                    {t("Ângulo", "Angle")} · {art.angle}°
                    <input
                      type="range"
                      max="360"
                      value={art.angle}
                      onChange={(e) =>
                        update({ angle: +e.target.value }, "angle")
                      }
                    />
                  </label>
                )}
                <button className="apply" onClick={() => show("")}>
                  {t("Concluir", "Done")}
                </button>
              </>
            )}
            {panel === "variants" && (
              <>
                <div className="gallery">
                  {variants.map((value, i) => (
                    <button key={i} onClick={() => run(() => update(value))}>
                      <Thumb value={value} />0{i + 1}
                    </button>
                  ))}
                </div>
                <button className="apply" onClick={variations}>
                  <Shuffle />
                  {t("Gerar outras", "Generate more")}
                </button>
              </>
            )}
            {panel === "library" && (
              <>
                <b>{t("Favoritos", "Favorites")}</b>
                {!favorites.length && (
                  <small>
                    {t(
                      "Use o coração para salvar uma criação neste navegador.",
                      "Use the heart to save a creation in this browser.",
                    )}
                  </small>
                )}
                <div className="gallery">
                  {favorites.map(({ art: value, size: dims }, i) => (
                    <button
                      key={i}
                      onClick={() =>
                        run(() => {
                          update(value);
                          setSize(dims);
                        })
                      }
                    >
                      <Thumb value={value} />
                      {dims.join(" × ")}
                    </button>
                  ))}
                </div>
                <b>{t("Histórico da sessão", "Session history")}</b>
                <div className="gallery">
                  {history
                    .map((value, i) => (
                      <button
                        key={i}
                        className={i === index ? "selected" : ""}
                        onClick={() =>
                          run(() => {
                            group.current = "";
                            go(i);
                          })
                        }
                      >
                        <Thumb value={value} />
                        {styles[value.style]}
                      </button>
                    ))
                    .reverse()}
                </div>
              </>
            )}
            {panel === "texture" && (
              <>
                <Thumb value={art} />
                <label>
                  {t("Tamanho do grão", "Grain size")} · {art.grainSize} px
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={art.grainSize}
                    onChange={(e) =>
                      update({ grainSize: +e.target.value }, "grainSize")
                    }
                  />
                </label>
                <div className="tabs">
                  {[
                    t("Fino", "Fine"),
                    t("Colorido", "Color"),
                    t("Uniforme", "Uniform"),
                  ].map((name, i) => (
                    <button
                      key={i}
                      aria-pressed={art.texture === i}
                      onClick={() => update({ texture: i })}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <button className="apply" onClick={() => show("")}>
                  {t("Concluir", "Done")}
                </button>
              </>
            )}
            {panel === "color" && (
              <>
                <small>
                  {t(
                    "Harmonias a partir da cor central. Os cadeados preservam suas cores.",
                    "Harmonies use the middle swatch. Locked colors are preserved.",
                  )}
                </small>
                {[
                  t("Análoga", "Analogous"),
                  t("Complementar", "Complementary"),
                  t("Monocromática", "Monochrome"),
                ].map((name, i) => {
                  const colors = harmony(art.colors[2], i);
                  return (
                    <button
                      className="harmony"
                      key={name}
                      onClick={() => run(() => update({ colors }))}
                    >
                      <span>
                        {colors.map((c, j) => (
                          <i key={j} style={{ background: c }} />
                        ))}
                      </span>
                      {name}
                    </button>
                  );
                })}
                <button
                  className="apply"
                  onClick={() => run(() => upload.current?.click())}
                >
                  <ImagePlus />
                  {t("Extrair paleta de imagem", "Extract image palette")}
                </button>
              </>
            )}
            {panel === "preview" && (
              <>
                <select
                  value={device}
                  onChange={(e) => preview(+e.target.value)}
                >
                  {[
                    "macOS",
                    "iPhone",
                    "iPad",
                    "GitHub",
                    "LinkedIn",
                    "Website",
                  ].map((v, i) => (
                    <option key={v} value={i}>
                      {v}
                    </option>
                  ))}
                </select>
                <div className={"mock mock" + device}>
                  <Thumb value={art} />
                  {device === 0 ? (
                    <>
                      <b>
                        ●　 Finder <Wifi size={12} />
                        9:41
                      </b>
                      <div>
                        <Calendar />
                        <Folder />
                        <Notebook />
                        <Settings />
                      </div>
                    </>
                  ) : device < 3 ? (
                    <strong>9:41</strong>
                  ) : device < 5 ? (
                    <div>
                      <Heart />
                      <b>@obolseiro</b>
                    </div>
                  ) : (
                    <>
                      <b className="navmock">
                        GDPR <span>●　●　●</span>
                      </b>
                      <strong>GDPR</strong>
                      <span className="mockcta">
                        {t("Criar gradiente", "Create gradient")} →
                      </span>
                    </>
                  )}
                </div>
                <button
                  className="apply"
                  onClick={() =>
                    run(() =>
                      setSize(
                        [
                          [2560, 1600],
                          [1170, 2532],
                          [2048, 1536],
                          [1280, 640],
                          [1584, 396],
                          [1920, 1080],
                        ][device],
                      ),
                    )
                  }
                >
                  {t("Usar tamanho", "Use size")} ·{" "}
                  {
                    [
                      "2560 × 1600",
                      "1170 × 2532",
                      "2048 × 1536",
                      "1280 × 640",
                      "1584 × 396",
                      "1920 × 1080",
                    ][device]
                  }
                </button>
              </>
            )}
            {panel === "export" && (
              <>
                <div className="tabs">
                  {["png", "jpeg", "webp", "movie"].map((v) => (
                    <button
                      key={v}
                      aria-pressed={v === format}
                      disabled={v === "movie" && !videoType}
                      onClick={() => choose(v)}
                    >
                      {v === "movie" ? t("Vídeo", "Video") : v.toUpperCase()}
                    </button>
                  ))}
                </div>
                {format === "movie" ? (
                  <small>
                    {videoType?.slice(6).toUpperCase()} · 6 s · 960 px ·{" "}
                    {t("Mantenha esta aba ativa.", "Keep this tab active.")}
                  </small>
                ) : (
                  <b>
                    {w} × {h} px
                  </b>
                )}
                {["jpeg", "webp"].includes(format) && (
                  <label>
                    {t("Qualidade", "Quality")} · {quality}%
                    <input
                      type="range"
                      value={quality}
                      min="1"
                      onChange={(e) => setQuality(+e.target.value)}
                    />
                  </label>
                )}
                <button
                  className="apply"
                  disabled={busy}
                  onClick={() => download(format)}
                >
                  <Download />
                  {t("Baixar", "Download")}
                </button>
                <button onClick={() => download("copy")}>
                  <Copy />
                  {t("Copiar imagem", "Copy image")}
                </button>
              </>
            )}
          </div>
        </dialog>
      )}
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
