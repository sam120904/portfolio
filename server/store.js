import { services, fail } from "./firebase.js";
import { portfolio } from "../src/data/portfolio.js";
import { validate, published } from "../shared/content.js";
export async function read(kind = "draft") {
  const ref = services().db.doc("portfolio/" + kind);
  const current = (await ref.get()).data();
  return current
    ? { ...current, data: validate(JSON.parse(current.data)) }
    : { revision: 0, data: validate(portfolio), history: [] };
}
export async function save(uid, revision, data, action) {
  const { db } = services();
  const content = validate(data);
  return db.runTransaction(async (tx) => {
    const ref = db.doc("portfolio/draft");
    const old = (await tx.get(ref)).data();
    if ((old?.revision ?? 0) !== revision)
      fail(409, "Changes made elsewhere. Reload before saving.");
    const history = [
      { uid, action, time: Date.now() },
      ...(old?.history || []),
    ].slice(0, 20);
    const next = {
      revision: revision + 1,
      history,
      data: JSON.stringify(content),
    };
    tx.set(ref, next);
    if (action === "publish")
      tx.set(db.doc("portfolio/live"), {
        revision: next.revision,
        data: JSON.stringify(published(content)),
      });
    return { ...next, data: content };
  });
}
