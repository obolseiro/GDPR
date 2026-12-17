import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";
const digest = (key) => createHash("sha256").update(key).digest("hex");
export function service(filename, origin) {
  const db = new DatabaseSync(filename);
  db.exec(
    "CREATE TABLE IF NOT EXISTS designs(id TEXT PRIMARY KEY, value TEXT NOT NULL, token TEXT NOT NULL, expires INTEGER NOT NULL)",
  );
  const prune = () =>
    db.prepare("DELETE FROM designs WHERE expires<=?").run(Date.now());
  const timer = setInterval(prune, 3600000).unref();
  const clients = new Map();
  const api = createServer(async (req, res) => {
    const send = (status, obj = {}) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(obj));
    };
    if (req.headers.origin && req.headers.origin !== origin) return send(403);
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE");
    if (req.method === "OPTIONS") return send(204);
    const minute = Math.floor(Date.now() / 60000);
    const key = req.socket.remoteAddress;
    for (const [k, v] of clients) if (v.minute !== minute) clients.delete(k);
    const usage = clients.get(key) ?? { minute, hits: 0 };
    clients.set(key, usage);
    if (++usage.hits > 60) return send(429);
    try {
      if (req.url === "/designs" && req.method === "POST") {
        if (req.headers["content-type"] !== "application/json")
          return send(415);
        const parts = [];
        let size = 0;
        for await (const part of req) {
          size += part.length;
          if (size > 65536) return send(413);
          parts.push(part);
        }
        const value = Buffer.concat(parts).toString("utf8");
        const scene = JSON.parse(value);
        if (scene?.art?.colors?.length !== 5 || !Array.isArray(scene.size))
          return send(400);
        prune();
        if (
          db.prepare("SELECT COUNT(*) AS count FROM designs").get().count >=
          5000
        )
          return send(503);
        const id = randomBytes(6).toString("hex").toUpperCase(),
          token = randomBytes(24).toString("hex"),
          expires = Date.now() + 7 * 86400000;
        db.prepare("INSERT INTO designs VALUES(?,?,?,?)").run(
          id,
          value,
          digest(token),
          expires,
        );
        return send(201, { id, token, expires });
      }
      const id = req.url.match(/^\/designs\/([A-F0-9]{12})$/)?.[1];
      if (!id) return send(404);
      if (req.method === "DELETE") {
        const result = db
          .prepare("DELETE FROM designs WHERE id=? AND token=?")
          .run(
            id,
            digest((req.headers.authorization ?? "").replace(/^Bearer /, "")),
          );
        return send(result.changes ? 200 : 404);
      }
      if (req.method !== "GET") return send(405);
      const entry = db
        .prepare("SELECT value FROM designs WHERE id=? AND expires>?")
        .get(id, Date.now());
      return entry ? send(200, JSON.parse(entry.value)) : send(404);
    } catch {
      return send(400);
    }
  });
  api.on("close", () => {
    clearInterval(timer);
    db.close();
  });
  return api;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const port = Number(process.env.PORT || 8787);
  service(
    process.env.DNA_DB || "server/designs.sqlite",
    process.env.EDITOR_ORIGIN || "http://localhost:5173",
  ).listen(port, "127.0.0.1", () => console.log("DNA · 127.0.0.1:" + port));
}
