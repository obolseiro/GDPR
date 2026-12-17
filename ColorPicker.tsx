import { converter, formatCss, formatHex, displayable, parse } from "culori";
import { useState, type ReactNode, type PointerEvent } from "react";
import { Check } from "lucide-react";

function hsv(hex: string) {
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const v = Math.max(r, g, b),
    d = v - Math.min(r, g, b);
  const h = d
    ? 60 * (v === r ? (g - b) / d : v === g ? 2 + (b - r) / d : 4 + (r - g) / d)
    : 0;
  return [(h + 360) % 360, v ? d / v : 0, v];
}
function hex([h, s, v]: number[]) {
  return (
    "#" +
    [5, 3, 1]
      .map((n) => {
        const k = (n + h / 60) % 6;
        return Math.round(
          255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))),
        )
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
type Props = {
  initial: string;
  automatic?: string;
  colors: string[];
  english: boolean;
  preview: (value: string) => ReactNode;
  apply: (value: string) => void;
};
export function ColorPicker({
  initial,
  automatic,
  colors,
  english,
  preview,
  apply,
}: Props) {
  const t = (pt: string, en: string) => (english ? en : pt);
  const [coords, setCoords] = useState(() => hsv(initial));
  const [h, s, v] = coords;
  const [draft, setDraft] = useState(initial);
  const [format, choose] = useState("HEX");
  const [typed, type] = useState<string | null>(null);
  const valid = /^#[0-9a-f]{6}$/i.test(draft);
  const current = valid ? draft : hex(coords);
  function move(next: number[]) {
    type(null);
    setCoords(next);
    setDraft(hex(next));
  }
  function select(value: string) {
    type(null);
    setDraft(value);
    if (/^#[0-9a-f]{6}$/i.test(value)) setCoords(hsv(value));
  }
  function position(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    move([
      h,
      clamp((e.clientX - rect.left) / rect.width),
      clamp(1 - (e.clientY - rect.top) / rect.height),
    ]);
  }
  const suggestions = automatic
    ? colors.map((c) => {
        const [h, s, v] = hsv(c);
        return hex([h, s * 0.32, v > 0.5 ? 0.94 : 0.19]);
      })
    : colors;
  return (
    <div className="picker">
      {preview(current)}
      <div
        className="spectrum"
        style={{ backgroundColor: "hsl(" + h + " 100% 50%)" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          position(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) position(e);
        }}
      >
        <i
          style={{
            left: s * 100 + "%",
            top: (1 - v) * 100 + "%",
            background: hex(coords),
          }}
        />
        <input
          type="range"
          aria-label={t("Saturação", "Saturation")}
          value={Math.round(s * 100)}
          onChange={(e) => move([h, +e.target.value / 100, v])}
        />
        <input
          type="range"
          aria-label={t("Brilho", "Brightness")}
          value={Math.round(v * 100)}
          onChange={(e) => move([h, s, +e.target.value / 100])}
        />
      </div>
      <input
        className="hue"
        type="range"
        max="360"
        aria-label={t("Matiz", "Hue")}
        value={h}
        onChange={(e) => move([+e.target.value, s, v])}
      />
      <div className="pickerRow">
        <label>
          <i style={{ background: current }} />
          <select
            className="formatChoice"
            aria-label={t("Formato", "Format")}
            value={format}
            onChange={(e) => {
              choose(e.target.value);
              type(null);
              setDraft(current);
            }}
          >
            {["HEX", "RGB", "HSL", "OKLCH"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <input
            aria-label={format}
            className={format === "HEX" ? "" : "cssInput"}
            spellCheck={false}
            value={
              format === "HEX"
                ? draft
                : (typed ??
                  formatCss(converter(format.toLowerCase() as "rgb")(current)))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" && valid) apply(current);
            }}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const v = e.target.value.trim();
              if (format === "HEX") {
                select("#" + v.replace(/^#/, "").slice(0, 6).toLowerCase());
                return;
              }
              const color = parse(v);
              if (color) {
                select(formatHex(color));
              } else setDraft("");
              type(v);
            }}
            aria-invalid={!valid}
          />
        </label>
        {automatic && (
          <button className="browse" onClick={() => apply("")}>
            <i style={{ background: automatic }} />
            {t("Automático", "Automatic")}
          </button>
        )}
      </div>
      {typed && valid && !displayable(typed) && (
        <small>{t("Ajustado à gama sRGB", "Clipped to sRGB")}</small>
      )}
      <small>
        {automatic
          ? t(
              "Tons da paleta · Automático ao trocar cores",
              "Palette tones · Auto when colors change",
            )
          : t("Cores da paleta", "Palette colors")}
      </small>
      <div className="tones">
        {suggestions.map((c, i) => (
          <button
            key={i}
            title={c}
            aria-label={c}
            style={{ background: c }}
            onClick={() => select(c)}
          >
            {current === c && <Check />}
          </button>
        ))}
      </div>
      <button
        className="apply"
        disabled={!valid}
        onClick={() => apply(current)}
      >
        {t("Aplicar", "Apply")}
      </button>
    </div>
  );
}
