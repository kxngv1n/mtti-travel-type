# mtti-travel-type

[![ci](https://github.com/kxngv1n/mtti-travel-type/actions/workflows/ci.yml/badge.svg)](https://github.com/kxngv1n/mtti-travel-type/actions/workflows/ci.yml)

여행 장면 20개에 답하면 16가지 여행 성향 중 하나를 고르고, 그 결과를 일정 생성 엔진에 들어가는 취향 점수 6개로 바꾸는 테스트다. LLM 기반 여행 일정 생성 연구의 일부이고, 실서비스에 적용했다(2026).

데모: https://kxngv1n.github.io/mtti-travel-type/ (응답은 브라우저 밖으로 전송되지 않는다)

## Summary

- 문항 20개는 모두 구체적인 상황이다("오사카 도착, 오후 3시. 체크인을 막 끝냈다."). 축 네 개를 번갈아 묻고, 축마다 5문항이다.
- 결과 화면은 사용자가 고른 답을 인용한다. "후기 500개 게스트하우스 대신 후기 없는 골목 료칸"처럼 나온다. 미리 써 둔 설명만 보여 주던 이전 버전은 "누구에게나 나오는 글 같다"는 피드백을 받았다.
- 퍼센트는 쓰지 않는다. 축마다 "5문항 중 4번"을 보여 주고, 3:2로 갈린 축은 "거의 반반"으로 표시한다. 무작위로 답해도 한 축이 3:2로 갈릴 확률이 62.5%다.
- 엔진에는 4글자 유형이 아니라 축 점수(−100–100)에서 계산한 연속 취향 점수를 넘긴다. 같은 유형 안의 벡터 거리(최대 80.4)가 이웃 유형 사이 거리(평균 21.4)보다 크다.

<table>
<tr>
<td width="50%"><img src="figures/demo-question.png" alt="문항 화면"></td>
<td width="50%"><img src="figures/demo-result.png" alt="결과 화면"></td>
</tr>
</table>

## 사용법

Node 22.18 이상. 런타임 의존성은 없다.

```ts
import { QUESTIONS, typeCode, getType, axisCounts, pickEvidence, axisScores, tasteFromAxes } from "mtti-travel-type";

const picks = QUESTIONS.map((q) => q.a.val);   // 문항 순서대로 고른 극
typeCode(picks);                // "AVLD"
getType("AVLD").name;           // 16유형 설명
axisCounts(picks).AR;           // { total: 5, picked: 5, pole: "A", near: false }
pickEvidence(picks);            // 결과에 인용할 내 답 3개
tasteFromAxes(axisScores(picks)); // { photo, local, nature, food, luxury, activity } 0–100
```

```bash
npm install
npm test          # 단위 테스트 10개
npm run build     # src → docs/lib (데모가 이 빌드를 그대로 쓴다)
npm run serve     # http://localhost:8000
```

## 구조

| 축 | 첫 극 (+20) | 둘째 극 (−20) | 쓰이는 곳 |
|---|---|---|---|
| AR | 알찬 | 여유 | 하루 장소 수, 취향 벡터 |
| VC | 탐험 | 안정 | 장소를 고르는 기준, 취향 벡터 |
| LE | 탐구 | 감성 | 식사 자리 기준, 취향 벡터 |
| DS | 계획 | 즉흥 | 대안을 넣을지 여백을 둘지 |

```
src/
  questions.ts   문항 20개 (상황, 선택지, 인용용 짧은 표현)
  types16.ts     16유형 (한 줄, 행동 3개, 맞지 않는 여행)
  scoring.ts     축 점수, 유형 코드, 센 수, 일관성, 인용 선택
  engine.ts      취향 벡터, 엔진 설정, 일정에 생기는 변화
docs/            웹 데모 (GitHub Pages), docs/lib는 빌드 결과
analysis/        Python 노트북: 무작위 응답 기준선, 취향 벡터 공간, 문항 형식 점검
legacy/          원본 JavaScript
```

취향 벡터 계산식은 [0004](docs/decisions/0004-scores-not-labels.md)에 있다. 이 벡터로 후보 장소를 고르는 쪽은 [taste-vector-scoring](https://github.com/kxngv1n/taste-vector-scoring)이다.

## 분석

응답 데이터 없이 문항과 채점 규칙만으로 확인할 수 있는 것을 [`analysis/evaluation.ipynb`](analysis/evaluation.ipynb)에서 계산했다. 축마다 5문항이므로 무작위 응답은 축별 이항분포 B(5, 0.5)이고, 2²⁰가지 응답을 직접 세지 않고 정확히 계산할 수 있다.

| 확인한 것 | 결과 | 반영 |
|---|---|---|
| 무작위 응답에서 한 축이 3:2로 갈릴 확률 | 62.5% | 3:2 축은 "거의 반반"으로 표시 |
| 네 축이 모두 4:1 이상으로 갈릴 확률 | 2.0% | |
| 일관성(20문항 중 같은 방향) | 무작위 기대값 13.75, 16 이상은 8.4% | 결과에 무작위 기준선을 함께 표시 |
| 같은 유형 안 벡터 거리 vs 이웃 유형 사이 | 최대 80.4 vs 평균 21.4 | 엔진에는 연속 점수를 넘김 |
| 선택지 순서 | 20문항 모두 첫 선택지가 A·V·L·D | 데모에서 선택지 순서를 무작위화 |

<img src="figures/random-baseline.png" alt="무작위 응답 기준선" width="85%">

<img src="figures/taste-space.png" alt="취향 벡터 216개의 주성분" width="60%">

## 설계 기록

| 번호 | 결정 |
|---|---|
| [0001](docs/decisions/0001-situational-items.md) | 문항은 자기보고 대신 상황으로 쓴다 |
| [0002](docs/decisions/0002-quote-the-answers.md) | 결과 화면은 사용자가 고른 답을 인용한다 |
| [0003](docs/decisions/0003-no-fake-percentages.md) | 퍼센트 대신 센 수를 보여 준다 |
| [0004](docs/decisions/0004-scores-not-labels.md) | 엔진에는 유형 라벨 대신 축 점수를 넘긴다 |

## 코드 리뷰

옮기면서 다시 읽고 고친 것과 남겨 둔 것.

- 원본은 모든 문항에서 첫 선택지가 A·V·L·D 쪽이었다. 화면 위쪽을 고르는 습관이 결과를 한쪽으로 민다. 데모는 세션마다 선택지 순서를 섞고, 채점은 선택지의 극으로 한다.
- "20문항 중 14개가 같은 방향"은 무작위로 답해도 54% 확률로 나온다. 이 숫자만 보여 주면 일관된 성향처럼 읽혀서, 무작위 평균을 옆에 적었다.
- 데모가 채점 로직을 따로 갖지 않도록 `src/`를 컴파일한 `docs/lib`를 그대로 불러온다. CI가 빌드 결과와 커밋된 파일이 같은지 확인한다.
- LE 축은 첫 선택지가 평균 4.6자 길고, 한 문항은 10자 차이가 난다. 길이가 긴 쪽이 더 구체적으로 읽힐 수 있다. 문항은 원본 그대로 두었다.
- 취향 벡터 계수는 설계 문서 값을 그대로 썼다. 실제 일정 만족도로 맞춘 값은 아니다.

## 한계와 다음 단계

- 신뢰도와 타당도를 응답 데이터로 검증하지 않았다. 다음으로 볼 것은 축별 내적 일관성(5문항의 상관), 재검사 신뢰도, 문항별 선택 비율이다. 원본 서비스는 응답자 300명이 넘기 전에는 유형 분포를 보여 주지 않도록 막아 두었다.
- 축 네 개가 서로 독립이라고 가정했다. 실제 응답에서 AR과 DS처럼 상관이 높은 쌍이 있으면 축을 다시 나눠야 한다.
- 5문항짜리 축은 3:2와 4:1 사이의 해상도가 거칠다. 문항을 늘리거나, 한쪽으로 확실히 갈린 응답에서는 문항을 일찍 끝내는 적응형 방식을 생각할 수 있다.
- 유형 설명과 "맞지 않는 여행" 문장이 실제 행동과 맞는지는 일정 편집 기록(장소를 빼거나 바꾼 기록)과 비교해야 알 수 있다.

## 개발 기록

원본 커밋 이력은 [docs/HISTORY.md](docs/HISTORY.md), 원본 소스는 [legacy/](legacy)에 있다. 이 저장소로 정리하는 작업(TypeScript 변환, 테스트, 분석 노트북)에는 Claude Code를 썼다.

## 라이선스

MIT
