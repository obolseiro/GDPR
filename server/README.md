# Gradient DNA

Optional local code service for the editor. GitHub Pages only serves the static editor. Normal links work without this service.

Use Node.js 24 or later. In separate terminals from the repository root, run

```sh
node server/dna.mjs
```

```sh
VITE_DNA_URL=http://127.0.0.1:8787 npm run dev
```

Open http://localhost:5173 and expand Gradient DNA in Gallery. Creating a code explicitly uploads the scene, including text and any audio analysis. Anyone with the code can read it. SQLite stores the scene in clear text. Keep private material out of shared scenes. The browser retains the deletion token. Codes expire after seven days and expired records are pruned hourly and before insertion.

- `POST /designs` takes JSON up to 64 KiB and returns a 12-digit hexadecimal ID, deletion token and expiry.
- `GET /designs/{id}` returns a scene. `DELETE /designs/{id}` requires the bearer token.
- Defaults are `EDITOR_ORIGIN=http://localhost:5173`, `PORT=8787` and `DNA_DB=server/designs.sqlite`. Use a persistent writable database path. The service binds to loopback.
- The service caps storage at 5,000 entries and limits requests to 60 per minute per socket IP. A reverse proxy can share one IP across clients. Before public hosting, configure TLS, origin, proxy rate limits, storage policy and abuse handling. Set the public API URL at editor build time.

Run `node --test server/dna.test.mjs` to test creation, lookup and deletion.
