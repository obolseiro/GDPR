import { useState } from "react";
import { restore, type Scene } from "./studio";
const base = import.meta.env.VITE_DNA_URL?.replace(/\/$/, "");
type Code = { id: string; token: string; expires: number };
export function DNA({
  english,
  scene,
  open,
}: {
  english: boolean;
  scene: Scene;
  open: (s: Scene) => void;
}) {
  const t = (a: string, b: string) => (english ? b : a);
  const [codes, put] = useState<Code[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("gdpr-codes") || "[]").filter(
        (c: Code) => c.expires > Date.now(),
      );
    } catch {
      return [];
    }
  });
  const [id, enter] = useState(""),
    [error, warn] = useState(false),
    [busy, wait] = useState(false);
  if (!base) return null;
  function store(list: Code[]) {
    put(list);
    localStorage.setItem("gdpr-codes", JSON.stringify(list));
  }
  async function request(method: string, code?: Code) {
    wait(true);
    warn(false);
    try {
      const url =
        base + "/designs" + (method === "POST" ? "" : "/" + (code?.id ?? id));
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(code ? { Authorization: "Bearer " + code.token } : {}),
        },
        body: method === "POST" ? JSON.stringify(scene) : undefined,
      });
      if (!res.ok) throw Error();
      if (code) store(codes.filter((v) => v !== code));
      else if (method === "POST") store([await res.json(), ...codes]);
      else {
        const next = restore(await res.text());
        if (!next) throw Error();
        open(next);
      }
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  return (
    <details>
      <summary>Gradient DNA</summary>
      <p>
        {t(
          "Envie o projeto ao servidor por 7 dias. Quem tiver o código poderá abrir. A chave de exclusão fica neste navegador.",
          "Send this design to the server for 7 days. Anyone with the code can open it. Deletion keys stay in this browser.",
        )}
      </p>
      <button
        className="browse"
        disabled={busy}
        onClick={() => request("POST")}
      >
        {t("Enviar e gerar código", "Upload and create code")}
      </button>
      {codes.map((c) => (
        <div className="row" key={c.id}>
          <code>{c.id}</code>
          <button disabled={busy} onClick={() => request("DELETE", c)}>
            {t("Excluir", "Delete")}
          </button>
        </div>
      ))}
      <input
        className="search"
        placeholder="DNA"
        value={id}
        onChange={(e) => enter(e.target.value.trim().toUpperCase())}
      />
      <button
        disabled={busy || !/^[A-F0-9]{12}$/.test(id)}
        onClick={() => request("GET")}
      >
        {t("Abrir", "Open")}
      </button>
      {error && (
        <small>
          {t(
            "Falha na solicitação. Confira o código e o servidor.",
            "Request failed. Check the code and server.",
          )}
        </small>
      )}
    </details>
  );
}
