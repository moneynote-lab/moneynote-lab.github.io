# 머니노트 랩 · MoneyNote Lab

생활 속에서 새는 돈을 막는 작은 웹 도구들을 모아 두는 곳입니다. 모두 정적 파일이고,
설치·로그인·개인정보 입력 없이 브라우저에서 바로 동작합니다.

| 경로 | 도구 | 한 줄 소개 |
| --- | --- | --- |
| [`./deposit-guard/`](./deposit-guard/) | 퇴실 방어 (Deposit Guard) | 원상복구 감가상각·장기수선충당금·청소비 진단 + 대응 문자 |
| [`./real-pick/`](./real-pick/) | 광고뺀 픽 (RealPick) | 단점부터 적는 생활용품 비교 + 광고 판별기 |
| [`./solo-afterwork/`](./solo-afterwork/) | 혼놀 보드 | 퇴근 후 혼자 노는 취향 보드 (루트 33개) |
| [`./solo-meal-plan/`](./solo-meal-plan/) | 한끼값 | 1인 가구 가성비 한끼 플래너 (배달 vs 집밥 절감 계산) |
| [`./safe-deal/`](./safe-deal/) | 안전거래 스캐너 (Safe Deal) | 깡통전세 위험 비율·HUG 보증한도·사기 체크리스트·계약서 특약 |

## 운영 방식

- GitHub Pages, `main` 브랜치 루트. Jekyll 처리 없이 원본 그대로 서빙(`.nojekyll`).
- 각 도구는 서브폴더 단위로 배포합니다: `deposit-guard/`, `real-pick/`, `solo-afterwork/`, `solo-meal-plan/`, `safe-deal/`.
- 사용자 데이터는 저장하지 않습니다. `solo-*` 도구의 입력값은 방문자 브라우저의 `localStorage`에만 남고, `deposit-guard/`와 `safe-deal/`은 아무것도 저장하지 않습니다.
- 쿠키·분석 스크립트·광고 스크립트를 넣지 않습니다.

## 로컬에서 보기

```bash
python3 -m http.server 8000   # http://localhost:8000
```
