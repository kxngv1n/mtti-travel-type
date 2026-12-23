export type Axis = "AR" | "VC" | "LE" | "DS";
export type Pole = "A" | "R" | "V" | "C" | "L" | "E" | "D" | "S";

/** The four axes and their poles. The first pole scores +20 per item, the second −20. */
export const AXES: Record<Axis, readonly [Pole, Pole]> = { AR: ["A", "R"], VC: ["V", "C"], LE: ["L", "E"], DS: ["D", "S"] };

export const AXIS_LABELS: Record<Axis, readonly [string, string]> = {
  AR: ["알찬", "여유"],
  VC: ["탐험", "안정"],
  LE: ["탐구", "감성"],
  DS: ["계획", "즉흥"],
};

export interface Option {
  val: Pole;
  label: string;
  /** 6–12 characters, quoted back on the result screen. */
  short: string;
}

export interface Question {
  axis: Axis;
  q: string;
  /** The concrete situation: place, time, what is left. */
  sub?: string;
  a: Option;
  b: Option;
}

export interface TravelType {
  code: string;
  emoji: string;
  name: string;
  tagline: string;
  bullets: string[];
  /** A trip style this type does not enjoy. Every type has a different one. */
  avoid: string;
}

/** One answer per question, by index; null = not answered yet. */
export type Picks = Array<Pole | null | undefined>;
