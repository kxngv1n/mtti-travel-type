// UI for the MTTI demo. All scoring comes from ./lib (compiled from src/), so the demo and the
// tested library cannot drift apart. Answers live only in memory and in the URL hash.
import {
  QUESTIONS, typeCode, getType, axisScores, axisCounts, consistency, pickEvidence,
  tasteFromAxes, itineraryEffects, AXIS_LABELS,
} from "./lib/index.js";

const app = document.getElementById("app");
const N = QUESTIONS.length;
let picks = new Array(N).fill(null);
let index = 0;
// The original item order always puts the A/V/L/D pole first, which biases people who tend to
// pick the top option (see analysis/evaluation.ipynb). Each session shuffles the order per item.
let swap = QUESTIONS.map(() => Math.random() < 0.5);

const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Answers are encoded as a/b per question so a result can be shared or reopened.
const encode = () => picks.map((p, i) => (p === QUESTIONS[i].a.val ? "a" : "b")).join("");
function decode(s) {
  if (!/^[ab]{20}$/.test(s)) return null;
  return [...s].map((c, i) => (c === "a" ? QUESTIONS[i].a.val : QUESTIONS[i].b.val));
}

function start() {
  app.replaceChildren(el(`
    <div class="card">
      <p class="muted small">여행 성향 테스트 · MTTI</p>
      <h1>여행에서 나는 어떻게 움직이는 사람일까</h1>
      <p>오사카, 교토, 방콕 같은 실제 여행 장면 20개에서 둘 중 하나를 고른다. 3분 정도 걸린다.</p>
      <p class="muted">결과는 16가지 유형 중 하나와, 일정 엔진에 들어가는 취향 점수 6개로 나온다. 결과 화면은 내가 고른 답을 그대로 인용해서 설명한다.</p>
      <button class="primary" id="go">시작하기</button>
      <button class="ghost" id="sample">예시 결과 먼저 보기</button>
    </div>`));
  document.getElementById("go").onclick = () => { picks = new Array(N).fill(null); index = 0; swap = QUESTIONS.map(() => Math.random() < 0.5); ask(); };
  document.getElementById("sample").onclick = () => {
    picks = QUESTIONS.map((q, i) => ([0, 1, 4, 5, 8, 9, 13, 14, 16].includes(i) ? q.a.val : q.b.val));
    result();
  };
}

function ask() {
  const q = QUESTIONS[index];
  const [first, second] = swap[index] ? [q.b, q.a] : [q.a, q.b];
  const done = picks.filter((p) => p != null).length;
  app.replaceChildren(el(`
    <div class="top">
      <button class="back" id="back" ${index === 0 ? "disabled" : ""}>← 이전</button>
      <span class="count">${index + 1} / ${N}</span>
    </div>
    <div class="bar"><i style="width:${(done / N) * 100}%"></i></div>
    <div class="card">
      <div class="q">${esc(q.q)}</div>
      ${q.sub ? `<div class="sub">${esc(q.sub)}</div>` : `<div class="sub"></div>`}
      <button class="opt ${picks[index] === first.val ? "picked" : ""}" data-v="${first.val}">${esc(first.label)}</button>
      <button class="opt ${picks[index] === second.val ? "picked" : ""}" data-v="${second.val}">${esc(second.label)}</button>
    </div>`));
  document.getElementById("back").onclick = () => { index--; ask(); };
  app.querySelectorAll(".opt").forEach((b) => {
    b.onclick = () => {
      picks[index] = b.dataset.v;
      if (index < N - 1) { index++; ask(); } else { result(); }
    };
  });
}

function result() {
  const code = typeCode(picks);
  const t = getType(code);
  const counts = axisCounts(picks);
  const scores = axisScores(picks);
  const { same, total } = consistency(picks);
  const evidence = pickEvidence(picks);
  const taste = tasteFromAxes(scores);
  const effects = itineraryEffects(code);
  history.replaceState(null, "", "#a=" + encode());

  const axisRow = (ax) => {
    const c = counts[ax];
    const [left, right] = AXIS_LABELS[ax];
    const s = scores[ax]; // −100..100, positive = left pole
    const w = Math.abs(s) / 2;
    const pos = s >= 0 ? `right:50%;width:${w}%` : `left:50%;width:${w}%`;
    const side = s >= 0 ? left : right;
    const verdict = c.near ? `거의 반반 (${side} ${c.picked}번)` : `${side} 쪽 ${c.total}문항 중 ${c.picked}번`;
    return `<div class="axis">
      <div class="lab"><span>${left}</span><span class="muted small">${verdict}</span><span>${right}</span></div>
      <div class="track"><i style="${pos};background:var(--${ax})"></i></div>
    </div>`;
  };
  const tasteNames = { photo: "사진", local: "로컬", nature: "자연", food: "음식", luxury: "고급", activity: "활동" };

  app.replaceChildren(el(`
    <div class="card">
      <div class="hero">
        <div class="emoji" aria-hidden="true">${t.emoji}</div>
        <div class="code">${code}</div>
        <div class="name">${esc(t.name)}</div>
        <p class="tagline">${esc(t.tagline)}</p>
        <p class="muted small">20문항 중 ${same}개가 같은 방향 (무작위로 답하면 평균 14개)</p>
      </div>

      <h2>이런 식으로 여행한다</h2>
      <ul class="plain">${t.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>

      <h2>내가 고른 답</h2>
      ${evidence.map((e) => `<div class="quote"><span class="muted small">${esc(e.title)}</span><br><b>${esc(e.chosen)}</b> <span class="muted">(${esc(e.other)} 대신)</span></div>`).join("")}

      <h2>맞지 않는 여행</h2>
      <div class="avoid">${esc(t.avoid)}</div>

      <h2>네 가지 축</h2>
      ${["AR", "VC", "LE", "DS"].map(axisRow).join("")}

      <h2>일정이 이렇게 달라진다</h2>
      <div>${effects.map((f) => `<div class="effect"><span class="k">${esc(f.sub)}</span><span>${esc(f.title)}</span></div>`).join("")}</div>

      <h2>엔진에 들어가는 취향 점수</h2>
      ${Object.entries(taste).map(([k, v]) => `<div class="taste"><span>${tasteNames[k]}</span><span class="t"><i style="width:${v}%"></i></span><span class="v">${v}</span></div>`).join("")}
      <p class="muted small">이 점수로 후보 장소를 줄 세운다: <a href="https://github.com/kxngv1n/taste-vector-scoring">taste-vector-scoring</a></p>

      <div class="row">
        <button class="ghost" id="again">다시 하기</button>
        <button class="primary" id="share">결과 링크 복사</button>
      </div>
    </div>`));
  window.scrollTo(0, 0);
  document.getElementById("again").onclick = () => { history.replaceState(null, "", location.pathname); start(); };
  document.getElementById("share").onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); toast("링크를 복사했어요"); } catch { toast(location.href); }
  };
}

function toast(msg) {
  const d = document.createElement("div");
  d.className = "toast";
  d.textContent = msg;
  document.body.append(d);
  setTimeout(() => d.remove(), 1800);
}

const shared = decode(new URLSearchParams(location.hash.slice(1)).get("a") ?? "");
if (shared) { picks = shared; result(); } else { start(); }
