import { test } from "node:test";
import assert from "node:assert/strict";
import { service } from "./dna.mjs";
test("share, read and remove", async (t) => {
  const api = service(":memory:", "http://localhost:5173");
  await new Promise((r) => api.listen(0, "127.0.0.1", r));
  t.after(() => api.close());
  const url = "http://127.0.0.1:" + api.address().port + "/designs";
  const scene = {
    size: [1500, 500],
    art: { colors: Array(5).fill("#333333") },
  };
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(scene),
  });
  assert.equal(response.status, 201);
  const { id, token } = await response.json();
  const link = url + "/" + id;
  assert.deepEqual(await (await fetch(link)).json(), scene);
  assert.equal((await fetch(link, { method: "DELETE" })).status, 404);
  assert.equal(
    (
      await fetch(link, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      })
    ).status,
    200,
  );
  assert.equal((await fetch(link)).status, 404);
});
