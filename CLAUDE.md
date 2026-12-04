# OliveBio Homepage — 작업 규칙 (모든 팀원 · 모든 Claude 세션 공통)

팀원 3명(김준혁·임상민·박성원)이 이 폴더를 함께 씁니다. 누가 작업하든 **버전 기록이 끊기지 않게** 아래 순서를 반드시 따릅니다.
상위 폴더의 `/home/ubuntu/CLAUDE.md`(비밀값 유출 방지 규칙)도 함께 적용됩니다.

## 0. 구조
- `public/index.html` — **실제 사이트(작업 대상은 이 파일 하나).** 페이지 전체가 한 파일이고 외부 패키지가 없습니다.
- `public/img/` — 사진(WebP). 예전 버전들이 참조하므로 **지우거나 이름을 바꾸지 말고 새 파일로 추가**합니다.
- `version-collection/` — 버전별 스냅샷 `v.X.Y.Z.html` + `CHANGELOG.md`. **읽기 전용 기록이므로 절대 직접 고치지 않습니다.**
- `scripts/version.js` — 버전 도우미 (`npm run v:*`).
- Supabase(현황 공유 탭)는 v.1.3.0에서 제거했습니다. `supabase/schema.sql`은 예전 기록일 뿐 사이트가 쓰지 않습니다.

## 1. 작업 순서 (필수)
1. **시작 전 상태 확인**: `npm run v:status`
   - "작업 중"에 다른 팀원이 있으면 → 손대지 말고 사용자에게 알린 뒤 지시를 받습니다.
   - "마지막 저장 이후 수정됨"이면 → 누군가 저장 안 한 변경이 있다는 뜻. 덮어쓰지 말고 사용자에게 먼저 묻습니다.
2. **작업 시작 선언**: `npm run v:start -- "할 작업 한 줄"`
3. `public/index.html`(필요하면 `public/img/`)을 수정합니다.
4. **확인**: 브라우저로 열어 보거나 `npm start` → http://127.0.0.1:8080 . 한국어/English, General/Developer 4가지 조합이 모두 깨지지 않는지 봅니다.
5. **버전 저장**: `npm run v:save -- <patch|minor|major> "바뀐 내용 한 줄"`
   - `patch` 문구·색·버그 수정 같은 작은 변경 (v.1.2.1 → v.1.2.2)
   - `minor` 새 기능·새 섹션·구조 변경 (v.1.2.1 → v.1.3.0)
   - `major` 전면 개편 (v.1.2.1 → v.2.0.0)
   - 스냅샷 생성, CHANGELOG 기록(날짜·작업자 자동), 작업 중 표시 해제를 한 번에 합니다.
6. **사이트에 반영 (commit + push)**: `v:save`만으로는 사이트가 바뀌지 않습니다. GitHub `main`에 push하면 GitHub Actions가 `public/`을 자동 배포합니다(1~2분).
   ```bash
   git status                                   # 무엇이 바뀌었는지 먼저 보기
   git add public version-collection            # 고친 파일만 골라서 (README.md 등을 고쳤으면 함께)
   # ↓ 커밋 전에 /home/ubuntu/CLAUDE.md 2~4번 비밀값 점검을 하고 결과를 한 줄로 알립니다
   git commit -m "v.X.Y.Z: 바뀐 내용 한 줄"
   git push
   ```
   - `git add -A` / `git add .`는 쓰지 않습니다. `.env`, `data/`가 올라가면 안 됩니다.
   - push 후 Actions 실행이 성공했는지, 사이트가 열리는지 확인합니다. (실패하면 저장소의 **Actions** 탭에서 원인 확인)
   - **push 권한**: 이 서버의 push 키(SSH 별칭 `github-olivebio`)는 임상민 계정에만 있습니다. 다른 팀원 계정에서 push가 거부되면 → 임상민에게 push를 부탁하거나, 저장소 Collaborator로 초대받아 본인 키를 등록합니다. 키·토큰을 파일로 복사해 나눠 쓰지 않습니다.
   - 다른 팀원 계정에서 처음 `git`을 쓸 때 "dubious ownership" 오류가 나면: `git config --global --add safe.directory /home/ubuntu/projects/OliveBio-Hompage`
7. 끝나면 사용자에게 **새 버전 번호, 바뀐 내용, 사이트 반영 여부**를 알려 줍니다.

- 저장소: https://github.com/aiclaude1004-arch/olivebio · 사이트: https://aiclaude1004-arch.github.io/olivebio/

- 시안(실험)을 여러 개 만들 때도 시안마다 `v:save` 해서 번호를 남깁니다. 마음에 드는 시안으로 돌아가려면 `npm run v:restore -- v.X.Y.Z`.
- 사용자가 버전 번호를 직접 지정하면 그 지시를 따르되, 그 경우에도 스냅샷·CHANGELOG 형식은 위와 같게 맞춥니다.

## 2. 콘텐츠 수정 위치 (`public/index.html` 안)
- 한국어 내용: `CONTENT` 객체 (팀원, 팀 사진 속 위치, 제품, 대회)
- 영어 내용: `CONTENT_EN` 객체 (같은 구조로 덮어씀). **한국어를 고치면 영어도 같이 고칩니다.**
- 화면에 고정된 문구: HTML 요소의 한국어 텍스트 + `data-en="영어"` 속성 (둘 다 고침)
- Developer(터미널) 테마: `<style>` 안의 `html[data-mode="dev"]` 규칙
- 팀원 자유 소개: `CONTENT.team[].intro`(영어는 `CONTENT_EN.team[].intro`)에 직접 적습니다.
- 다시 외부 서비스(Supabase 등)를 붙이게 되더라도 페이지에는 **공개용 키만.** secret/service_role 키는 절대 넣지 않습니다.

## 3. 하지 말 것
- `version-collection/`의 기존 파일 수정·삭제 (기록이 깨짐)
- `public/img/`의 기존 사진 삭제·이름 변경
- `.env`, `data/` 내용 읽기·출력·복사 (예전 로컬 서버용 비밀 키)
- 사진에 학번·전화번호 등 개인정보가 보이면 흐리게 처리한 뒤 올리기
