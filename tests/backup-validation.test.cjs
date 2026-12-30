const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const match = html.match(/const validate=\(d\)=>([^;]+);/);
assert.ok(match, "backup validator must exist in index.html");

const validate = new Function("qs", `return (d) => ${match[1]};`)(Array(10));

test("accepts a valid empty backup", () => {
  assert.equal(validate({ xp: 0, earned: [] }), true);
});

test("accepts valid progress for existing questions", () => {
  assert.equal(validate({ xp: 20, earned: [0, 3] }), true);
});

test("rejects question indexes outside the actual quiz", () => {
  assert.equal(validate({ xp: 10, earned: [10] }), false);
});

test("rejects duplicate question indexes", () => {
  assert.equal(validate({ xp: 20, earned: [2, 2] }), false);
});

test("rejects XP inconsistent with earned questions", () => {
  assert.equal(validate({ xp: 30, earned: [1, 2] }), false);
});

test("rejects negative and unsafe XP values", () => {
  assert.equal(validate({ xp: -10, earned: [0] }), false);
  assert.equal(validate({ xp: Number.MAX_SAFE_INTEGER + 1, earned: [0] }), false);
});

test("rejects non-array or malformed earned progress", () => {
  assert.equal(validate({ xp: 0, earned: null }), false);
  assert.equal(validate({ xp: 10, earned: ["1"] }), false);
});
