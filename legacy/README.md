# legacy

원본 코드베이스에서 가져온 파일을 수정 없이 둔다. `src/`는 이 파일들을 TypeScript로 옮긴 것이다.

| 파일 | 내용 | 옮긴 곳 |
|---|---|---|
| `mttiQuiz.js` | 문항 20개, 채점, 인용 선택 | `src/questions.ts`, `src/scoring.ts` |
| `mtti.js` | 16유형 설명, 엔진 설정, 취향 벡터 | `src/types16.ts`, `src/engine.ts` |

원본의 이미지 import 줄은 그대로 남아 있어 이 폴더 단독으로는 실행되지 않는다.
