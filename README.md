<div align="center">

# mtti-travel-type

**상황판단형 문항으로 여행 성향을 측정하고 일정 생성 엔진의 입력으로 변환하는 검사**

[![CI](https://github.com/kxngv1n/mtti-travel-type/actions/workflows/ci.yml/badge.svg)](https://github.com/kxngv1n/mtti-travel-type/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-%E2%89%A522.18-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/analysis-Python%20%2B%20Jupyter-3776AB?logo=python&logoColor=white)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[웹 데모](https://kxngv1n.github.io/mtti-travel-type/) · [분석 노트북](analysis/evaluation.ipynb) · [설계 결정 기록](docs/decisions)

</div>

<table>
<tr>
<td width="50%"><img src="figures/demo-question.png" alt="문항 화면"></td>
<td width="50%"><img src="figures/demo-result.png" alt="결과 화면"></td>
</tr>
</table>
<p align="center"><sub>[그림 1] 웹 데모의 문항 화면(왼쪽)과 결과 화면(오른쪽). 응답은 브라우저 밖으로 전송되지 않는다.</sub></p>

## 초록

MTTI(My Travel Type Indicator)는 여행 성향을 네 축, 16개 유형으로 측정하는 20문항 검사다. 문항은 성향을 직접 묻는 대신 구체적인 여행 상황에서의 선택을 묻고, 결과 화면은 축별 응답 수와 사용자가 실제로 고른 답을 근거로 제시한다. 일정 생성 엔진에는 유형 라벨 대신 축 점수에서 계산한 6차원 취향 벡터를 전달한다. 2026년 여행 일정 서비스에 적용했다.

응답 자료를 사용하지 않고 문항과 채점 규칙만으로 확인할 수 있는 측정 특성을 분석했다. 무작위 응답에서도 한 축이 3:2로 나뉠 확률은 62.5%이고, 일관성 점수의 기댓값은 20문항 중 13.75였다. 같은 유형에 속한 취향 벡터 간 거리(평균 41.2)는 유형 경계를 한 단계 넘는 이웃 조합 간 거리(평균 21.4)의 약 두 배였다. 이 결과를 3:2 축의 표시 방식, 무작위 기준선의 병기, 연속 점수의 전달에 반영했다. 신뢰도와 타당도는 아직 응답 자료로 검증하지 않았다.

<details>
<summary><b>Abstract (English)</b></summary>

MTTI (My Travel Type Indicator) is a 20-item test that places a traveler on four axes and one of 16 types. Items ask for a choice in a concrete travel situation rather than a self-description, and the result screen reports per-axis counts together with the answers the user actually chose. The itinerary engine receives a six-dimensional taste vector computed from the axis scores instead of the type label. The test was used in a travel planning service in 2026. Properties that follow from the items and scoring rules alone were analyzed without response data. Under random responding, the probability of a 3:2 split on an axis is 62.5%, and the expected consistency score is 13.75 out of 20. The mean distance between taste vectors within a type (41.2) is about twice the mean distance between neighboring score combinations across a type boundary (21.4). These results informed how 3:2 axes are labeled, the reporting of a random baseline, and the use of continuous scores. Reliability and validity have not yet been tested with response data.

</details>

### 주요 결과

| 분석 항목 | 결과 | 설계 반영 |
|---|---|---|
| 무작위 응답에서 한 축이 3:2로 나뉠 확률 | 62.5% | 3:2 축은 "거의 반반"으로 표시 |
| 무작위 응답의 일관성 점수 | 기댓값 13.75 / 20, 16점 이상 8.4% | 결과에 무작위 기준선을 함께 표시 |
| 취향 벡터 간 평균 거리(같은 유형 내 / 경계 이웃) | 41.2 / 21.4 | 엔진에 연속 점수 전달 |
| 선택지 제시 순서 | 20문항 모두 첫 선택지가 같은 쪽 극 | 데모에서 선택지 순서를 무작위화 |

## 1. 검사 구성

| 축 | 첫째 극(+20점) | 둘째 극(−20점) | 일정 생성에서의 용도 |
|:-:|---|---|---|
| AR | 알찬 | 여유 | 하루 방문 장소 수, 취향 벡터 |
| VC | 탐험 | 안정 | 장소 선택 기준, 취향 벡터 |
| LE | 탐구 | 감성 | 식사 장소 선택 기준, 취향 벡터 |
| DS | 계획 | 즉흥 | 대안 일정 또는 여유 시간의 배정 |

- 축마다 5문항을 AR, VC, LE, DS 순서로 번갈아 배치한다. 문항 수가 홀수이므로 모든 문항에 응답하면 동점이 발생하지 않는다.
- 문항은 도시, 시각, 남은 선택지를 명시한 상황으로 구성한다. 예: "오사카 도착, 오후 3시. 체크인을 막 끝냈다."([0001](docs/decisions/0001-situational-items.md))
- 결과 화면은 가장 치우친 축의 응답부터 인용한다. 예: "후기 500개 게스트하우스 대신 후기 없는 골목 료칸"([0002](docs/decisions/0002-quote-the-answers.md))

## 2. 채점과 취향 벡터

문항마다 ±20점을 부여해 축별 점수 $x \in \{-100, -60, -20, 20, 60, 100\}$ 를 계산하고, 부호로 네 글자 유형을 정한다. 취향 벡터는 AR, VC, LE 축의 점수에서 다음과 같이 계산한다.

| 취향 축 | 변환식(0–100으로 제한) |
|---|---|
| 사진 | 50 − 0.35·LE − 0.10·AR |
| 로컬 | 50 + 0.45·VC |
| 자연 | 50 − 0.25·AR + 0.10·VC |
| 음식 | 50 − 0.30·LE + 0.15·AR |
| 고급 | 50 − 0.40·VC |
| 활동 | 50 + 0.40·AR + 0.20·VC |

이 벡터로 후보 장소를 선별하는 모듈은 [taste-vector-scoring](https://github.com/kxngv1n/taste-vector-scoring)이다.

## 3. 측정 특성 분석

축마다 5문항이므로 무작위 응답에서 첫째 극을 고른 수는 이항분포 $B(5, 0.5)$ 를 따른다. 축끼리 독립이라는 가정에서 $2^{20}$ 가지 응답을 열거하지 않고 정확한 확률을 계산했다.

### 3.1 무작위 응답의 기준선

한 축이 3:2로 나뉠 확률은 62.5%이고, 네 축이 모두 4:1 이상으로 나뉠 확률은 2.0%다. 3:2로 나뉜 축은 무작위 응답과 구별하기 어려우므로 확정된 성향으로 표시하지 않는다.

일관성 점수는 최종 유형과 같은 방향으로 응답한 문항 수다. 무작위 응답에서도 14문항 이상이 같은 방향일 확률이 54%이므로, 점수만 제시하면 일관된 성향으로 오해할 수 있다. 결과 화면에 무작위 평균을 함께 표시했다.

<p align="center"><img src="figures/random-baseline.png" alt="무작위 응답의 기준선" width="85%"></p>
<p align="center"><sub>[그림 2] 무작위 응답에서 3:2로 나뉜 축의 수(왼쪽)와 일관성 점수의 분포(오른쪽)</sub></p>

### 3.2 유형 라벨과 취향 벡터

가능한 취향 벡터는 216개다. 같은 유형에 속한 벡터 간 거리는 평균 41.2(최대 80.4)이고, 유형 경계를 한 단계 넘는 이웃 조합 간 거리는 평균 21.4(최대 25.7)다. 라벨이 같아도 취향이 크게 다를 수 있고 라벨이 달라도 가까울 수 있으므로, 라벨은 결과 설명에만 사용한다([0004](docs/decisions/0004-scores-not-labels.md)).

<p align="center"><img src="figures/taste-space.png" alt="취향 벡터 216개의 주성분 분포" width="60%"></p>
<p align="center"><sub>[그림 3] 취향 벡터 216개의 주성분 분포. 점의 크기는 무작위 응답에서의 확률이다.</sub></p>

### 3.3 문항 형식

원본에서는 20문항 모두 첫 번째 선택지가 A·V·L·D 극에 해당했다. 먼저 제시된 선택지를 고르는 경향이 있으면 결과가 한쪽으로 치우치므로, 데모는 문항마다 선택지 순서를 무작위로 섞고 채점은 제시 위치와 무관하게 수행한다. LE 축은 첫 번째 선택지가 평균 4.6자 길다. 문항은 원본대로 유지했으며, 길이의 영향은 응답 자료로 확인해야 한다.

## 4. 사용 방법

Node.js 22.18 이상이 필요하며 런타임 의존성은 없다.

```bash
git clone https://github.com/kxngv1n/mtti-travel-type && cd mtti-travel-type
npm install
npm test          # 단위 테스트 10개
npm run build     # src를 docs/lib로 컴파일(웹 데모가 사용)
npm run serve     # http://localhost:8000
```

```ts
import { QUESTIONS, typeCode, getType, axisCounts, pickEvidence, axisScores, tasteFromAxes } from "mtti-travel-type";

const picks = QUESTIONS.map((q) => q.a.val);   // 문항 순서대로 고른 극
typeCode(picks);                   // "AVLD"
getType("AVLD").name;              // 유형 설명
axisCounts(picks).AR;              // { total: 5, picked: 5, pole: "A", near: false }
pickEvidence(picks);               // 결과 화면에 인용할 응답 3개
tasteFromAxes(axisScores(picks));  // { photo, local, nature, food, luxury, activity }, 각 0–100
```

```
src/         문항 20개, 유형 16개, 채점, 취향 벡터 변환
docs/        웹 데모(GitHub Pages)와 설계 결정 기록. docs/lib는 src의 컴파일 결과
analysis/    측정 특성 분석 노트북(Python)
test/        단위 테스트
```

웹 데모는 별도의 채점 코드를 두지 않고 `src/`를 컴파일한 결과를 사용한다. CI가 컴파일 결과와 저장된 파일의 일치를 확인한다.

## 5. 한계와 향후 과제

- **신뢰도와 타당도.** 응답 자료로 검증하지 않았다. 축별 내적 일관성, 재검사 신뢰도, 문항별 선택 비율을 우선 확인해야 한다.
- **축의 독립성.** 네 축이 독립이라고 가정했다. 실제 응답에서 AR과 DS처럼 상관이 높은 쌍이 나타나면 축 구성을 다시 검토해야 한다.
- **측정 해상도.** 축마다 5문항으로는 3:2와 4:1 사이의 구분이 거칠다. 문항을 늘리거나, 응답이 뚜렷한 축의 문항을 줄이는 적응형 검사를 검토할 수 있다.
- **변환 계수.** 취향 벡터의 계수는 설계 문서의 값을 사용했으며, 실제 일정 만족도로 추정한 값이 아니다.
- **유형 설명의 타당성.** 유형별 설명이 실제 행동과 일치하는지는 사용자가 일정에서 장소를 바꾸거나 제외한 기록과 비교해야 확인할 수 있다.

## 6. 문서

| 설계 결정 기록 | 내용 |
|:-:|---|
| [0001](docs/decisions/0001-situational-items.md) | 자기보고형 대신 상황판단형 문항을 사용한다 |
| [0002](docs/decisions/0002-quote-the-answers.md) | 결과 화면은 사용자가 고른 답을 인용한다 |
| [0003](docs/decisions/0003-no-fake-percentages.md) | 백분율 대신 응답 수를 표시한다 |
| [0004](docs/decisions/0004-scores-not-labels.md) | 엔진에는 유형 라벨 대신 축 점수를 전달한다 |

원본은 2026년 6–8월에 비공개 코드베이스에서 직접 작성했으며, 원본 소스(`mttiQuiz.js`, `mtti.js`)는 수정 없이 [legacy/](legacy)에 보관한다. 이 저장소는 해당 기능을 TypeScript 모듈로 재구성하고 테스트, 웹 데모, 분석 노트북을 추가한 것이며, 재구성 과정에는 AI 코딩 도구(Claude Code)를 함께 사용했다. 이력과 원본 대비 변경 사항은 [개발 이력](docs/HISTORY.md)에 정리했다.

**관련 저장소** · [taste-vector-scoring](https://github.com/kxngv1n/taste-vector-scoring) (후보 선별) · [travel-route-repair](https://github.com/kxngv1n/travel-route-repair) (동선 보정) · [geo-zone-clustering](https://github.com/kxngv1n/geo-zone-clustering) (권역 생성)

---

<sub>MIT License · © 2026 김강빈 (Kangbin Kim) · 인하대학교 산업경영공학과</sub>
