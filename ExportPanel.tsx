import { useState, useRef, useEffect } from "react";
import { codeFor, project, batch, saveFile } from "./outputs";
import { snapshot, type Scene } from "./studio";
export function ExportPanel({
  scene,
  english,
  code,
}: {
  scene: Scene;
  english: boolean;
  code: boolean;
}) {
  const t = (pt: string, en: string) => (english ? en : pt);
  const { art } = scene;
  const [mode, choose] = useState(
    code
      ? [6, 7].includes(art.style)
        ? "CSS"
        : art.style === 9
          ? "SVG"
          : "JSON"
      : "sizes",
  );
  const [fps, setFps] = useState(12);
  const [progress, setProgress] = useState(-1);
  const [message, say] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  if (code) {
    const source = codeFor(scene, mode);
    return (
      <>
        <small>
          {t(
            "Linear e Radial oferecem código de gradiente. Cápsulas oferece SVG. O código aproxima a base sem textura, efeitos, sombras ou texto.",
            "Linear and Radial support gradient code. Capsules supports SVG. Code approximates the base without texture, effects, shadows or text.",
          )}
        </small>
        <select
          value={mode}
          onChange={(e) => {
            choose(e.target.value);
            say("");
          }}
        >
          {[
            "JSON",
            ...([6, 7].includes(art.style)
              ? ["CSS", "React", "Tailwind", "HTML", "GLSL", "WebGL", "SVG"]
              : art.style === 9
                ? ["SVG"]
                : []),
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        {["CSS", "React", "Tailwind", "HTML"].includes(mode) && (
          <div
            style={{
              height: 108,
              borderRadius: 14,
              background: codeFor(scene, "CSS").slice(12, -1),
            }}
          />
        )}
        <textarea
          readOnly
          rows={8}
          onFocus={(e) => e.target.select()}
          value={source}
        />
        <button
          className="apply"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(source);
              say(t("Copiado", "Copied"));
            } catch {
              say(t("Selecione e copie o código", "Select and copy the code"));
            }
          }}
        >
          {message || t("Copiar", "Copy")}
        </button>
        <button
          onClick={() =>
            saveFile(
              new Blob([source]),
              "gdpr." +
                ({ React: "jsx", WebGL: "html", Tailwind: "txt" }[mode] ??
                  mode.toLowerCase()),
            )
          }
        >
          {t("Salvar arquivo", "Save file")}
        </button>
      </>
    );
  }
  return (
    <>
      <button className="browse" onClick={() => project(scene)}>
        {t("Salvar projeto .gdpr", "Save .gdpr project")}
      </button>
      <select
        disabled={progress >= 0}
        value={mode}
        onChange={(e) => {
          choose(e.target.value);
          say("");
        }}
      >
        <option value="sizes">
          {t(
            "Wallpapers · 3 tamanhos + projeto",
            "Wallpapers · 3 sizes + project",
          )}
        </option>
        <option value="wallpaper">
          {t("Wallpaper interativo · HTML", "Interactive wallpaper · HTML")}
        </option>
        <option value="wallpack">
          {t("Wallpaper completo · ZIP", "Full wallpaper · ZIP")}
        </option>
        <option value="themes">
          {t("Claro e escuro · ZIP", "Light and dark · ZIP")}
        </option>
        <option value="GIF">GIF · 480 px</option>
        <option value="frames">
          {t("Sequência PNG", "PNG sequence")} · 960 px
        </option>
      </select>
      {["frames", "wallpack", "wallpaper", "GIF"].includes(mode) && (
        <select
          value={fps}
          disabled={progress >= 0}
          onChange={(e) => setFps(+e.target.value)}
        >
          {[8, 12, 16, 24].map((f) => (
            <option value={f} key={f}>
              {f} FPS
            </option>
          ))}
        </select>
      )}
      {mode === "wallpack" && (
        <small>
          {t(
            "Inclui PNG, página animada, projeto e modo econômico. Use a barra de espaço para pausar.",
            "Includes PNG, animated page, project and battery saver. Press Space to pause.",
          )}
        </small>
      )}
      {mode === "sizes" && (
        <small>1920 × 1080 · 1080 × 1080 · 1080 × 1920</small>
      )}
      {["frames", "wallpack", "wallpaper"].includes(mode) && (
        <small>
          {t(
            "Limite de 180 quadros por pacote. Reduza a duração ou FPS se necessário.",
            "180 frames per archive. Reduce duration or FPS as needed.",
          )}
        </small>
      )}
      {progress >= 0 ? (
        <button className="apply" onClick={() => controller.current?.abort()}>
          {t("Cancelar", "Cancel")} · {progress}%
        </button>
      ) : (
        <button
          className="apply"
          disabled={
            ["frames", "wallpack", "wallpaper"].includes(mode) &&
            fps * (art.fx?.duration ?? 6) > 180
          }
          onClick={async () => {
            const task = new AbortController();
            controller.current = task;
            setProgress(0);
            say("");
            try {
              await batch(scene, mode, fps, setProgress, task.signal);
            } catch {
              if (!task.signal.aborted)
                say(t("Não foi possível exportar", "Could not export"));
            } finally {
              setProgress(-1);
            }
          }}
        >
          {t("Exportar", "Export")}
        </button>
      )}
      {message}
    </>
  );
}
export function Compression({
  scene,
  quality,
  format,
}: {
  scene: Scene;
  quality: number;
  format: string;
}) {
  const [image, setImage] = useState({ url: "", bytes: 0 });
  const [w, h] = scene.size;
  useEffect(() => {
    let disposed = false,
      url = "";
    const timer = setTimeout(async () => {
      try {
        const blob = await snapshot(
          scene.art,
          w,
          h,
          "image/" + format,
          quality / 100,
        );
        if (!disposed) {
          url = URL.createObjectURL(blob);
          setImage({ url, bytes: blob.size });
        }
      } catch {
        if (!disposed) setImage({ url: "", bytes: 0 });
      }
    }, 350);
    return () => {
      disposed = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [scene.art, w, h, quality, format]);
  return image.url ? (
    <div className="compression">
      <img src={image.url} alt={format} />
      <small>{(image.bytes / 1024).toFixed(1)} KB</small>
    </div>
  ) : null;
}
