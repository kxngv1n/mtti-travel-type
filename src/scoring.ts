import { QUESTIONS } from "./questions.ts";
import { TYPES_16 } from "./types16.ts";
import { AXES } from "./types.ts";
import type { Axis, Picks, Pole, TravelType } from "./types.ts";

const AXIS_ORDER: Axis[] = ["AR", "VC", "LE", "DS"];

/** Raw axis scores, each −100..100: +20 for every first-pole answer, −20 for every second-pole answer. */
export function axisScores(picks: Picks): Record<Axis, number> {
  const s: Record<Axis, number> = { AR: 0, VC: 0, LE: 0, DS: 0 };
  QUESTIONS.forEach((q, i) => {
    const v = picks[i];
    if (v == null) return;
    s[q.axis] += v === AXES[q.axis][0] ? 20 : -20;
  });
  return s;
}

/** Four-letter code from the sign of each axis. Five items per axis, so a full answer sheet never ties. */
export function typeCode(picks: Picks): string {
  const s = axisScores(picks);
  return AXIS_ORDER.map((ax) => (s[ax] >= 0 ? AXES[ax][0] : AXES[ax][1])).join("");
}

export function getType(code: string): TravelType {
  return TYPES_16.find((t) => t.code === code) ?? TYPES_16[0];
}

export interface AxisCount {
  total: number;
  /** answers matching the winning pole */
  picked: number;
  pole: Pole;
  /** 3:2 split. The result says "almost even" instead of a confident label. */
  near: boolean;
}

/**
 * "4 of 5" per axis. Earlier versions showed a percentage taken from a hard-coded table,
 * which had no definition; a count anyone can verify replaces it.
 */
export function axisCounts(picks: Picks): Record<Axis, AxisCount> {
  const code = typeCode(picks);
  const out = {} as Record<Axis, AxisCount>;
  AXIS_ORDER.forEach((ax, k) => {
    const items = QUESTIONS.map((q, i) => ({ q, i })).filter(({ q }) => q.axis === ax);
    const pole = code[k] as Pole;
    const picked = items.filter(({ i }) => picks[i] === pole).length;
    out[ax] = { total: items.length, picked, pole, near: Math.abs(picked * 2 - items.length) <= 1 };
  });
  return out;
}

/** How many answers point the same way as the final type ("16 of 20"). */
export function consistency(picks: Picks): { same: number; total: number } {
  const code = typeCode(picks);
  let same = 0, total = 0;
  QUESTIONS.forEach((q, i) => {
    const v = picks[i];
    if (v == null) return;
    total++;
    if (v === code[AXIS_ORDER.indexOf(q.axis)]) same++;
  });
  return { same, total };
}

export interface Evidence {
  qIndex: number;
  title: string;
  chosen: string;
  other: string;
}

/**
 * Pick the user's own answers to quote on the result screen. Starting from the most lopsided
 * axis, take an item answered in the winning direction, preferring ones with a situation line.
 * A result that quotes what you actually chose cannot be a generic horoscope sentence.
 */
export function pickEvidence(picks: Picks, limit = 3): Evidence[] {
  const s = axisScores(picks);
  const byStrength = [...AXIS_ORDER].sort((a, b) => Math.abs(s[b]) - Math.abs(s[a]));
  const out: Evidence[] = [];
  for (const ax of byStrength) {
    if (out.length >= limit) break;
    const pole = s[ax] >= 0 ? AXES[ax][0] : AXES[ax][1];
    const cands = QUESTIONS.map((q, i) => ({ q, i })).filter(({ q, i }) => q.axis === ax && picks[i] === pole);
    if (!cands.length) continue;
    const { q, i } = cands.find(({ q }) => q.sub) ?? cands[0];
    const [chosen, other] = q.a.val === pole ? [q.a, q.b] : [q.b, q.a];
    out.push({ qIndex: i, title: q.q, chosen: chosen.short, other: other.short });
  }
  return out;
}
