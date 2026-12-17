import { DNA } from "./DNA";
import { useState } from "react";
import { initial, palettes } from "./render";
import { restore, type Scene } from "./studio";
import { project } from "./outputs";
import { type ReactNode } from "react";
const gallery = [
  {
    id: "HONEY",
    name: "Mel e vinho",
    author: "GDPR",
    scene: {
      size: [1920, 1080],
      art: {
        ...initial,
        style: 9,
        colors: palettes[28],
        collection: 1,
        soft: 100,
        grain: 5,
      },
    },
  },
  {
    id: "ORCHID",
    name: "Orquídea",
    author: "GDPR",
    scene: {
      size: [1500, 500],
      art: {
        ...initial,
        style: 8,
        colors: palettes[39],
        collection: 2,
        grain: 47,
      },
    },
  },
  {
    id: "NEON",
    name: "Neon",
    author: "GDPR",
    scene: {
      size: [1080, 1920],
      art: {
        ...initial,
        style: 3,
        colors: palettes[45],
        collection: 2,
        fx: { fringe: 20, glass: 40 },
      },
    },
  },
  {
    id: "LAGOON",
    name: "Lagoa",
    author: "GDPR",
    scene: {
      size: [1920, 1080],
      art: { ...initial, style: 2, colors: palettes[25], fx: { metal: 60 } },
    },
  },
];
export const entries = gallery
  .map((item) => ({ ...item, scene: restore(JSON.stringify(item.scene))! }))
  .filter((i) => i.scene);
export function Gallery({
  scene,
  english,
  open,
  thumb,
}: {
  scene: Scene;
  english: boolean;
  open: (s: Scene) => void;
  thumb: (s: Scene) => ReactNode;
}) {
  const [query, search] = useState("");
  const t = (a: string, b: string) => (english ? b : a);
  const list = entries.filter((i) =>
    (i.id + " " + i.name + " " + i.author).toLowerCase().includes(
      query
        .trim()
        .toLowerCase()
        .replace(/^gdpr-/, ""),
    ),
  );
  return (
    <>
      <DNA english={english} scene={scene} open={open} />
      <input
        className="search"
        value={query}
        onChange={(e) => search(e.target.value)}
        placeholder={t(
          "Nome ou código · GDPR-HONEY",
          "Name or code · GDPR-HONEY",
        )}
      />
      <div className="gallery">
        {list.map((item) => (
          <button key={item.id} onClick={() => open(item.scene)}>
            {thumb(item.scene)}
            <b>{item.name}</b>
            <small>
              GDPR-{item.id} · {item.author}
            </small>
          </button>
        ))}
      </div>
      {!list.length && (
        <small>{t("Nenhum modelo encontrado", "No designs found")}</small>
      )}
      <small>
        {t(
          "A galeria usa curadoria por pull request. Baixe o projeto e consulte as regras para participar.",
          "The gallery is curated through pull requests. Download your project and read the submission guidelines.",
        )}
      </small>
      <button className="browse" onClick={() => project(scene)}>
        {t("Salvar meu projeto", "Save my project")}
      </button>
      <a
        href={
          "https://github.com/obolseiro/GDPR/blob/main/" +
          (english ? "CONTRIBUTING.md" : "docs/CONTRIBUTING.pt-BR.md")
        }
        target="_blank"
        rel="noreferrer"
      >
        {t("Como participar", "How to contribute")}
      </a>
      <a
        href="https://github.com/obolseiro/GDPR/issues/new"
        target="_blank"
        rel="noreferrer"
      >
        {t("Denunciar ou solicitar remoção", "Report or request removal")}
      </a>
    </>
  );
}
