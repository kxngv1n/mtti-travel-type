import { test } from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS, TYPES_16, typeCode, getType, axisScores, axisCounts, consistency, pickEvidence, tasteFromAxes, engineSettings, AXES } from "../src/index.ts";
import type { Picks, Axis } from "../src/index.ts";

const all = (side: "a" | "b"): Picks => QUESTIONS.map((q) => q[side].val);

test("20 items, five per axis, asked in AR → VC → LE → DS rotation", () => {
  assert.equal(QUESTIONS.length, 20);
  for (const ax of Object.keys(AXES)) assert.equal(QUESTIONS.filter((q) => q.axis === ax).length, 5);
  QUESTIONS.forEach((q, i) => assert.equal(q.axis, (["AR", "VC", "LE", "DS"] as Axis[])[i % 4]));
});

test("every option belongs to its axis and both poles appear once per item", () => {
  for (const q of QUESTIONS) {
    assert.deepEqual([q.a.val, q.b.val].sort(), [...AXES[q.axis]].sort());
  }
});

test("short labels stay short enough to quote (≤ 16 chars)", () => {
  for (const q of QUESTIONS) for (const o of [q.a, q.b]) assert.ok(o.short.length <= 16, o.short);
});

test("16 distinct codes, each with its own 'does not fit' line", () => {
  assert.equal(new Set(TYPES_16.map((t) => t.code)).size, 16);
  assert.equal(new Set(TYPES_16.map((t) => t.avoid)).size, 16);
  for (const t of TYPES_16) assert.equal(t.bullets.length, 3);
});

test("all first poles → AVLD, all second poles → RCES, scores at the extremes", () => {
  assert.equal(typeCode(all("a")), "AVLD");
  assert.equal(typeCode(all("b")), "RCES");
  assert.deepEqual(axisScores(all("a")), { AR: 100, VC: 100, LE: 100, DS: 100 });
  assert.equal(getType("RCES").name, "여유로운 휴양객");
});

test("a 3:2 axis is reported as near, not as a confident label", () => {
  const picks = all("a");
  [0, 4].forEach((i) => (picks[i] = QUESTIONS[i].b.val)); // AR: 3 A, 2 R
  const c = axisCounts(picks).AR;
  assert.equal(c.picked, 3);
  assert.equal(c.near, true);
  assert.equal(axisCounts(all("a")).VC.near, false);
});

test("consistency counts answers that agree with the final code", () => {
  const picks = all("a");
  [0, 4].forEach((i) => (picks[i] = QUESTIONS[i].b.val));
  assert.deepEqual(consistency(picks), { same: 18, total: 20 });
});

test("evidence quotes the user's own choices, strongest axis first, preferring items with a situation", () => {
  const picks = all("b");
  [0, 4, 8].forEach((i) => (picks[i] = QUESTIONS[i].a.val)); // AR leans A (3:2), others fully second pole
  const ev = pickEvidence(picks);
  assert.equal(ev.length, 3);
  for (const e of ev) {
    const q = QUESTIONS[e.qIndex];
    assert.ok([q.a.short, q.b.short].includes(e.chosen));
    assert.notEqual(e.chosen, e.other);
  }
  assert.notEqual(QUESTIONS[ev[0].qIndex].axis, "AR"); // AR is the weakest axis here
});

test("taste vector: neutral at 50, clamped to 0–100, DS has no effect", () => {
  assert.deepEqual(tasteFromAxes({}), { photo: 50, local: 50, nature: 50, food: 50, luxury: 50, activity: 50 });
  const v = tasteFromAxes(axisScores(all("a")));
  for (const x of Object.values(v)) assert.ok(x >= 0 && x <= 100);
  const withD = all("a"), withS = all("a");
  [3, 7, 11, 15, 19].forEach((i) => (withS[i] = QUESTIONS[i].b.val));
  assert.deepEqual(tasteFromAxes(axisScores(withD)), tasteFromAxes(axisScores(withS)));
});

test("engine settings: each axis changes exactly one setting group", () => {
  assert.deepEqual(engineSettings("AVLD"), { pace: "빽빽", rhythm: "아침형", route: "로컬", food: "효율", flex: "플랜B" });
  assert.deepEqual(engineSettings("RCES"), { pace: "느긋", rhythm: "저녁형", route: "랜드마크", food: "미식", flex: "강행" });
});
