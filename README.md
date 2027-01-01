# Music Lab 0.30.0

보컬·기타 연습용 모바일 우선 PWA. GitHub Pages 배포와 기기 내 로컬 저장을 사용합니다.

## 히싱 자기 관찰

보컬 → 내 연습 → 히싱 분석 열기. 약·중 강도, 시간·반복·휴식·체크 후 자동 반복을 설정합니다. 60 BPM 준비 카운트 후 분석 중에는 화면 카운트만 표시합니다. 매 시도 신체 관찰을 마친 뒤 다음 시도를 준비합니다. 화면 이동·백그라운드·입력 중단에서 마이크와 타이머를 멈추며 자동 복구하지 않습니다.

50ms RMS, 평활 포락선, CV·증감 추세·구간별 비교와 신체 피드백을 별도로 저장합니다. 원본 녹음·외부 전송·점수화는 없습니다. 실험적 표시 기준은 호흡량·압력·긴장도·발성 능력을 측정하지 않습니다. [분석 근거와 한계](research/hissing-analysis.md)를 확인하세요.

브라우저 설정 보고와 합성 입력 자동 검사는 실제 아이패드 마이크의 음량 보정 검증을 대체하지 않습니다. 실제 기기의 운영체제 처리·사람의 히싱에 대한 타당성은 미검증입니다.

## 데이터와 검증

기존 schemaVersion 1, musiclab.data와 기존 보컬·기타 기록을 유지하고 선택적 hissSettings/hissDraft/hissSessions만 추가합니다. 앱 캐시와 기록은 분리됩니다. 저장 실패는 입력을 보존하며 중복 저장을 막습니다. 백업에 요약 음향 지표와 신체 체크·메모가 포함됩니다. 사이트 데이터 삭제·기기 변경에 대비해 설정에서 백업하세요. 자동 동기화는 지원하지 않습니다.

로컬 검사는 `for f in tests/*.test.cjs; do node "$f"; done`, 브라우저 검사는 Playwright Chromium·WebKit 설치 후 `node tests/hiss.browser.cjs`로 실행합니다. 브라우저 마이크 검사는 생성된 합성 마찰음 파일을 사용하며 사람의 녹음을 포함하지 않습니다. Pages 워크플로가 검사를 통과한 뒤 배포합니다.

## 실행·배포

Python 3의 `python3 -m http.server 8000`으로 실행합니다. 마이크는 HTTPS 또는 localhost에서만 사용 가능합니다. GitHub Settings → Pages → GitHub Actions를 선택합니다. 배포 시 app.js VERSION, version.json, sw.js RELEASE와 파일 목록을 함께 갱신합니다.
