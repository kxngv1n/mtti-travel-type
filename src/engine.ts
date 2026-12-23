import type { Axis } from "./types.ts";

export interface TasteVector {
  photo: number;
  local: number;
  nature: number;
  food: number;
  luxury: number;
  activity: number;
}

/**
 * Axis scores → six-axis taste vector (0–100) used by the candidate scorer
 * (taste-vector-scoring). Coefficients follow the design document (Eachus, Plog).
 * DS does not enter the vector; it only sets how much slack the itinerary keeps.
 */
export function tasteFromAxes({ AR = 0, VC = 0, LE = 0 }: Partial<Record<Axis, number>>): TasteVector {
  const clamp = (x: number) => Math.round(Math.max(0, Math.min(100, x)));
  return {
    photo: clamp(50 - LE * 0.35 - AR * 0.1),
    local: clamp(50 + VC * 0.45),
    nature: clamp(50 - AR * 0.25 + VC * 0.1),
    food: clamp(50 - LE * 0.3 + AR * 0.15),
    luxury: clamp(50 - VC * 0.4),
    activity: clamp(50 + AR * 0.4 + VC * 0.2),
  };
}

/** Engine settings derived from the code. AR sets pace and day rhythm; VC, LE and DS set one value each. */
export function engineSettings(code: string) {
  const [ar, vc, le, ds] = code.split("");
  return {
    pace: ar === "A" ? "빽빽" : "느긋",
    rhythm: ar === "A" ? "아침형" : "저녁형",
    route: vc === "V" ? "로컬" : "랜드마크",
    food: le === "E" ? "미식" : "효율",
    flex: ds === "D" ? "플랜B" : "강행",
  } as const;
}

/** What changes in the itinerary, one line per axis, shown under the result. */
export function itineraryEffects(code: string): Array<{ axis: Axis; title: string; sub: string }> {
  const [ar, vc, le, ds] = code.split("");
  return [
    { axis: "AR", sub: "일정 밀도", title: ar === "A" ? "하루에 5곳까지 넣는다" : "하루 3곳, 사이에 쉬는 시간" },
    { axis: "VC", sub: "장소를 고르는 기준", title: vc === "V" ? "유명한 곳보다 골목 가게 먼저" : "후기 많은 곳부터 채운다" },
    { axis: "LE", sub: "식사 자리 기준", title: le === "E" ? "밥은 분위기 좋은 곳으로" : "밥은 동선에서 가까운 곳으로" },
    { axis: "DS", sub: "계획이 어긋났을 때", title: ds === "D" ? "틀어질 때를 대비해 대안을 넣는다" : "여백을 남겨 그때 정한다" },
  ];
}
