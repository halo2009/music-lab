# Music Lab 0.30.1

보컬·기타 연습용 모바일 우선 PWA. 기기 내 로컬 저장과 GitHub Pages를 사용합니다.

## 호흡 기능 되돌림

사용자 요청으로 마이크 히싱 분석 기능과 마이크 권한 요청을 제거했습니다. 기존의 마이크 없는 짧은 스— 호흡 확인은 유지합니다. 0.30.0 소스는 `backup/hissing-analysis-0.30.0` 브랜치에 보관했습니다.

기존 schemaVersion 1, musiclab.data와 모든 기존 필드를 그대로 유지합니다. hissSettings/hissDraft/hissSessions는 사용하거나 재개하지 않고 백업에 보존합니다. 해당 필드가 있는 기기에서는 첫 로드 때 변경 전 원본 JSON을 musiclab.before-hiss-removal-0.30.1에 한 번 보관합니다. 실패해도 기존 데이터를 수정하거나 초기화하지 않습니다. 기록 → 백업과 복원에서 현재 백업 또는 변경 전 백업을 파일로 내보낼 수 있습니다. 사본도 같은 기기이므로 사이트 데이터 삭제에 대비해 파일로 내보내세요. 개인 데이터는 GitHub에 전송하지 않습니다.

## 실행·검증·배포

Python 3의 `python3 -m http.server 8000`으로 실행합니다. `tests/*.test.cjs`와 Playwright Chromium 브라우저 검사가 통과한 뒤 GitHub Actions에서 Pages에 배포합니다. 버전 변경 시 app.js, index.html, version.json, sw.js를 함께 갱신합니다. 캐시와 연습 데이터는 분리됩니다.

