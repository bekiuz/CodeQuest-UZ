const test = require("node:test");
const assert = require("node:assert/strict");
const { loadProgress, saveProgress, normalizeEarned, normalizeXp } = require("../progress.js");

function createStorage(values = {}, shouldThrow = false) {
  const data = new Map(Object.entries(values));
  return {
    getItem(key) {
      if (shouldThrow) throw new Error("storage blocked");
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      if (shouldThrow) throw new Error("storage blocked");
      data.set(key, String(value));
    },
    data
  };
}

test("loadProgress keeps only unique in-range integer question indexes", () => {
  const storage = createStorage({
    cqXP: "999",
    cqEarned: '[0,1,1,4,-1,5,"2"]'
  });

  assert.deepEqual(loadProgress(storage, 5), { xp: 50, earned: [0, 1, 4] });
});

test("loadProgress recovers from malformed JSON and non-finite XP", () => {
  const storage = createStorage({ cqXP: "Infinity", cqEarned: "{broken" });

  assert.deepEqual(loadProgress(storage, 5), { xp: 0, earned: [] });
});

test("loadProgress remains usable when browser storage is blocked", () => {
  assert.deepEqual(loadProgress(createStorage({}, true), 5), { xp: 0, earned: [] });
});

test("saveProgress stores normalized progress and keeps XP consistent with earned answers", () => {
  const storage = createStorage();

  assert.equal(saveProgress(storage, { xp: 12, earned: [1, 1, 9, 0] }, 3), true);
  assert.equal(storage.data.get("cqXP"), "20");
  assert.equal(storage.data.get("cqEarned"), "[0,1]");
});

test("saveProgress reports unavailable storage without throwing", () => {
  assert.equal(saveProgress(createStorage({}, true), { xp: 10, earned: [0] }, 5), false);
});

test("normalizers reject unsafe, fractional and negative values", () => {
  assert.equal(normalizeXp(-10, 50), 0);
  assert.equal(normalizeXp(1.5, 50), 0);
  assert.equal(normalizeXp(Number.MAX_SAFE_INTEGER + 1, 50), 0);
  assert.deepEqual(normalizeEarned([0, 1.2, -1, 2], 2), [0]);
});
