// ── MTTI 20문항 — 문항 데이터 + 채점 ───────────────────────────────────────
//
// `lib/mtti.js`에서 떼어낸 이유는 **번들 크기**다. mtti.js는 App.jsx(엔트리)와
// TypeTest(지연 로드)가 함께 쓰는데, 번들러는 **공유 모듈을 공통 부모(=엔트리)에 통째로** 싣는다.
// 그래서 20문항 본문이 첫 화면을 여는 모든 방문자에게 내려가고 있었다(2026-09-18 실측).
// 문항과 채점은 테스트를 시작한 사람만 필요하다.
//
// ⚠️ **여기서 mtti.js를 import하는 건 되지만, 반대는 안 된다.** 되돌리면 다시 엔트리로 끌려간다.
import { MTTI_AXES, tasteFromAxes } from "./mtti.js";

export const QUESTIONS = [
  // ── 1순환 ──
  { axis: "AR", q: "오사카 도착, 오후 3시. 체크인을 막 끝냈다.", sub: "저녁 약속은 없고, 도톤보리까지는 전철로 15분이다.",
    a: { val: "A", label: "바로 나간다. 오늘 반나절도 여행 시간이니까", short: "도착 당일 바로 나가기" },
    b: { val: "R", label: "숙소 근처만 한 바퀴 돌고 저녁 먹으러 간다", short: "첫날은 숙소 근처만" } },
  { axis: "VC", q: "교토 숙소를 고르는 중이다.", sub: "후기 500개가 달린 게스트하우스, 그리고 블로그 한 곳에만 나온 골목 안 료칸이 있다. 료칸은 후기가 거의 없다.",
    a: { val: "V", label: "료칸으로 한다. 정보가 적은 곳이 더 궁금하다", short: "후기 없는 골목 료칸" },
    b: { val: "C", label: "게스트하우스로 한다. 숙소는 확실한 편이 낫다", short: "후기 500개 게스트하우스" } },
  { axis: "LE", q: "교토 금각사 앞에 섰다.", sub: "입구에서 받은 안내문이 손에 있고, 연못에 건물이 비친다.",
    a: { val: "L", label: "언제 지어졌고 왜 유명한지 찾아본다", short: "배경부터 찾아보기" },
    b: { val: "E", label: "설명은 안 보고 한참 바라본다", short: "설명 없이 한참 보기" } },
  { axis: "DS", q: "도쿄에서 가려던 라멘집 앞, 줄이 40분이다.", sub: "일정에 넣어둔 곳이고, 걸어서 5분 거리에 평이 비슷한 다른 집이 있다.",
    a: { val: "D", label: "기다린다. 여기로 정해뒀으니까", short: "정한 집에서 40분 대기" },
    b: { val: "S", label: "가까운 다른 집으로 간다", short: "가까운 다른 집으로" } },

  // ── 2순환 ──
  { axis: "AR", q: "제주 서쪽에 하루를 통째로 쓸 수 있다.", sub: "협재해변, 한림공원, 차귀도 유람선, 수월봉이 후보에 있다.",
    a: { val: "A", label: "네 곳 다 넣는다. 아침 일찍 움직이면 된다", short: "하루에 네 곳 다" },
    b: { val: "R", label: "두 곳만 넣고 사이에 쉬는 시간을 둔다", short: "두 곳만 여유 있게" } },
  { axis: "VC", q: "방콕 골목에서 간판도 메뉴판도 없는 가게를 봤다.", sub: "안에 현지인 몇 명이 앉아 있고, 검색해도 정보가 안 나온다.",
    a: { val: "V", label: "그냥 들어가 본다", short: "정보 없는 가게 들어가기" },
    b: { val: "C", label: "정보가 없으면 다른 데로 간다", short: "검색되는 곳으로" } },
  { axis: "LE", q: "베이징에서 오후 시간이 비었다.", sub: "두 곳이 비슷한 거리에 있다.",
    a: { val: "L", label: "천단공원. 황제가 하늘에 제사 지내던 곳이다", short: "천단공원(역사)" },
    b: { val: "E", label: "후퉁 골목 찻집. 오래된 나무 가구에 향 냄새가 난다", short: "후퉁 골목 찻집" } },
  { axis: "DS", q: "다낭 해변 산책이 예상보다 일찍 끝났다.", sub: "저녁 식사까지 두 시간이 떴다.",
    a: { val: "D", label: "저장해둔 근처 목록을 열어 갈 곳을 정한다", short: "저장 목록에서 고르기" },
    b: { val: "S", label: "가까운 카페에 앉아 있다가 끌리면 움직인다", short: "카페에 앉아 있기" } },

  // ── 3순환 ──
  { axis: "AR", q: "오사카 숙소 후보가 둘 남았다.", sub: "가격은 비슷하다.",
    a: { val: "A", label: "난바역 도보 3분 호텔. 방은 좁지만 어디든 바로 간다", short: "역 앞 좁은 방" },
    b: { val: "R", label: "골목 안 료칸. 역까지 20분이지만 쉬기 좋다", short: "역에서 먼 쉬기 좋은 방" } },
  { axis: "VC", q: "숙소 사장님이 관광객은 잘 안 가는 식당을 알려줬다.", sub: "SNS에도 블로그에도 정보가 없다.",
    a: { val: "V", label: "가본다. 사장님이 추천한 거니까", short: "정보 없는 추천 식당" },
    b: { val: "C", label: "고맙지만 후기 있는 곳으로 간다", short: "후기 있는 곳으로" } },
  { axis: "LE", q: "파리 미술관에서 마음에 드는 그림 앞에 섰다.", sub: "옆에 설명판이 있고, 사람은 많지 않다.",
    a: { val: "L", label: "설명을 읽고 작가가 어떤 사람이었는지 찾아본다", short: "설명과 작가 찾아보기" },
    b: { val: "E", label: "설명은 안 읽고 그림만 본다", short: "그림만 보기" } },
  { axis: "DS", q: "오사카 2일차 아침, 숙소 사장님이 귀띔했다.", sub: "\"10분 거리에 현지인들 가는 아침 시장이 있어요.\" 오늘은 원래 네 곳을 볼 계획이었다.",
    a: { val: "D", label: "오늘은 계획대로 간다", short: "계획대로 진행" },
    b: { val: "S", label: "오전 계획을 시장으로 바꾼다", short: "오전 계획 바꾸기" } },

  // ── 4순환 ──
  { axis: "AR", q: "방콕 마지막 저녁, 숙소에서 오늘 사진을 넘겨본다.", sub: "오늘 여섯 군데를 다녔다.",
    a: { val: "A", label: "이 정도는 다녀야 온 값을 한다", short: "여섯 곳 다닌 게 만족" },
    b: { val: "R", label: "한두 곳에 더 오래 있을 걸 그랬다", short: "한두 곳에 더 오래" } },
  { axis: "VC", q: "후쿠오카 골목에서 길을 잃었다.", sub: "지도앱이 잘 안 잡히고, 관광객은 안 보이고 현지 상점만 있다. 다음 일정까지 한 시간 남았다.",
    a: { val: "V", label: "이 골목을 조금 더 걸어본다", short: "골목 더 걸어보기" },
    b: { val: "C", label: "큰길로 나가서 지도를 다시 잡는다", short: "큰길로 나가기" } },
  { axis: "LE", q: "여행에서 찍은 사진첩을 열었다.",
    a: { val: "L", label: "장소 정보, 입장료, 동선을 찍어둔 캡처가 많다", short: "정보 캡처가 많음" },
    b: { val: "E", label: "빛과 골목 분위기를 찍은 사진이 많다", short: "분위기 사진이 많음" } },
  { axis: "DS", q: "내일 야외 일정 두 개가 있는데 비 예보가 떴다.", sub: "강수 확률 60%.",
    a: { val: "D", label: "실내로 갈 수 있는 대안을 미리 찾아둔다", short: "실내 대안 미리 찾기" },
    b: { val: "S", label: "일단 자고, 아침에 보고 정한다", short: "아침에 보고 정하기" } },

  // ── 5순환 ──
  { axis: "AR", q: "여행 마지막 날, 오후 비행기다.", sub: "체크아웃 후 세 시간이 남는다.",
    a: { val: "A", label: "짐 맡기고 한 곳 더 보고 공항으로 간다", short: "마지막 날 한 곳 더" },
    b: { val: "R", label: "카페에서 쉬다가 여유 있게 공항으로 간다", short: "쉬다가 공항으로" } },
  { axis: "VC", q: "어제 후기 4.6점 식당에 갔는데 별로였다.", sub: "오늘 저녁도 골라야 한다.",
    a: { val: "V", label: "운이 없었던 걸로 치고 오늘도 그냥 고른다", short: "그냥 다시 고르기" },
    b: { val: "C", label: "후기가 더 많고 최근인 곳으로 다시 찾는다", short: "후기 더 꼼꼼히 보기" } },
  { axis: "LE", q: "여행 전날 밤, 침대에서 목적지를 검색하고 있다.",
    a: { val: "L", label: "그 도시가 어떤 곳인지 설명 글을 읽는다", short: "설명 글 읽기" },
    b: { val: "E", label: "사진과 영상을 넘겨 본다", short: "사진·영상 보기" } },
  { axis: "DS", q: "출발 사흘 전, 일정표를 열어봤다.",
    a: { val: "D", label: "시간까지 적혀 있다", short: "시간까지 정해둠" },
    b: { val: "S", label: "가고 싶은 곳 목록만 있다", short: "목록만 있음" } },
];

// 16유형 (MTTI). 코드 = A/R · V/C · L/E · D/S.
//
// ⚠️ 결과문 작성 규칙 — 예전 longDesc(유형당 4문단)를 폐기하고 만든 형식이다. 그 4문단은
//    16유형이 전부 같은 틀("당신은 ~하는 여행자입니다" → … → "그것이 당신의 여행입니다")로
//    끝나서, 읽는 사람에게 "생성된 글"이라는 신호를 정확히 보냈다. 그래서:
//  · tagline — 히어로 한 줄. 이 유형이 실제로 하는 선택을 따옴표로.
//  · bullets — 3줄. **관찰 가능한 행동**만 쓴다("하루에 네 곳도 넣는다"). "가슴이 뛴다" 같은
//    반증 불가능한 칭찬은 쓰지 않는다 — 누구에게나 맞는 문장이 바넘 효과를 만든다.
//  · avoid — 안 맞는 여행 한 줄. **진단은 거절할 줄 알아야 믿긴다.** 전부 칭찬이면 진단이 아니다.
//    (여기는 유형별로 반드시 달라야 한다. 같은 문장이 두 유형에 있으면 그게 티가 난다.)

export function calcAxisScores(picks) {
  const scores = { AR: 0, VC: 0, LE: 0, DS: 0 };
  QUESTIONS.forEach((q, i) => {
    const v = picks[i]; if (v == null) return;
    const [aVal] = MTTI_AXES[q.axis];
    scores[q.axis] += (v === aVal) ? 20 : -20;
  });
  return scores;
}
// 응답 → 4글자 MTTI 코드 (축 원점수 부호)

export function calcMTTI(picks) {
  const s = calcAxisScores(picks);
  return [s.AR >= 0 ? "A" : "R", s.VC >= 0 ? "V" : "C", s.LE >= 0 ? "L" : "E", s.DS >= 0 ? "D" : "S"].join("");
}

export function calcAxisCounts(picks) {
  const scores = calcAxisScores(picks);
  const out = {};
  for (const [axis, [aVal]] of Object.entries(MTTI_AXES)) {
    const qs = QUESTIONS.filter((q) => q.axis === axis);
    let aCount = 0;
    QUESTIONS.forEach((q, i) => { if (q.axis === axis && picks[i] === aVal) aCount++; });
    const isA = scores[axis] >= 0;
    const picked = isA ? aCount : qs.length - aCount;
    out[axis] = { total: qs.length, aCount, picked, isA, near: Math.abs(picked * 2 - qs.length) <= 1 };
  }
  return out;
}

/** 20문항 중 최종 유형과 같은 방향으로 답한 개수. "20문항 중 16개가 같은 방향" 문구용. */

export function consistencyCount(picks) {
  const code = calcMTTI(picks);
  const dir = { AR: code[0], VC: code[1], LE: code[2], DS: code[3] };
  let same = 0, total = 0;
  QUESTIONS.forEach((q, i) => {
    if (picks[i] == null) return;
    total++;
    if (picks[i] === dir[q.axis]) same++;
  });
  return { same, total };
}

// ── 결과에 인용할 "내가 고른 답" 고르기 ────────────────────────────────
//
// 왜 필요한가: 20문항을 풀어도 결과 화면에 내 답이 한 번도 안 나오면, 사람은 그 글을 "누구에게나
// 나오는 문장"으로 읽는다. 실제로 누른 선택지를 그대로 박아두면 지어낼 수 없는 문장이 되고,
// "AI가 쓴 것 같다"는 인상이 사라진다. LLM 호출 없이 코드가 고른다.
//
// 고르는 규칙: ① 치우침이 큰 축부터(그 사람을 가장 잘 설명하는 축) ② 그 축에서 자기 방향으로
// 답한 문항 중 sub(상황 설명)가 있는 것 우선 — 인용했을 때 장면이 그려진다.

export function pickEvidence(picks, limit = 3) {
  const scores = calcAxisScores(picks);
  const axesByStrength = Object.keys(MTTI_AXES)
    .sort((a, b) => Math.abs(scores[b]) - Math.abs(scores[a]));
  const out = [];
  for (const axis of axesByStrength) {
    if (out.length >= limit) break;
    const dir = scores[axis] >= 0 ? MTTI_AXES[axis][0] : MTTI_AXES[axis][1];
    const cands = QUESTIONS
      .map((q, i) => ({ q, i }))
      .filter(({ q, i }) => q.axis === axis && picks[i] === dir);
    if (cands.length === 0) continue; // 그 축을 한 문항도 자기 방향으로 안 골랐을 때(반반)
    const { q, i } = cands.find(({ q }) => q.sub) ?? cands[0];
    const chosen = q.a.val === dir ? q.a : q.b;
    const other  = q.a.val === dir ? q.b : q.a;
    out.push({ qIndex: i, title: q.q, chosen: chosen.short, other: other.short });
  }
  return out;
}

// ── "당신 일정은 이렇게 달라져요" — 축 하나가 엔진 값 하나를 바꾼다 ──────
//
// MTTI는 장식이 아니다. dnaFromMTTI가 그대로 generate-itinerary로 들어가 일정이 달라진다.
// 그런데 화면이 그걸 안 보여줘서 사용자에겐 그냥 성격 테스트로 보였다 — 우리만 가진 증거를
// 안 쓰고 있던 셈이다. 축마다 한 줄씩, 엔진에 실제로 들어가는 값(tag)까지 같이 노출한다.

export function calcTasteVector(picks) {
  return tasteFromAxes(calcAxisScores(picks));
}

/**
 * 축 원점수(AR/VC/LE, 각 -100~100) → taste 벡터 6축.
 * 20문항(calcTasteVector)과 간편 5축 설문(lib/quickTaste)이 **같은 산식**을 쓰도록 분리했다.
 * 두 경로가 각자 계산하면 같은 취향인데 다른 일정이 나온다.
 * D/S는 flex로만 직결되고 벡터에는 쓰지 않는다.
 */
