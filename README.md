# OliveBio Homepage

정적 홈페이지(GitHub Pages). 서버·DB 없이 동작합니다.
페이지 전체가 `public/index.html` 한 파일이고 외부 패키지가 없습니다.

## ⚠ 작업하기 전에 꼭 — 버전 관리 규칙
여러 팀원이 같은 폴더를 쓰기 때문에, 고치기 전과 후에 아래 명령을 실행해 주세요. (자세한 규칙: [CLAUDE.md](CLAUDE.md))

```bash
npm run v:status                          # 1. 지금 버전, 누가 작업 중인지, 저장 안 된 변경이 있는지
npm run v:start -- "할 작업"               # 2. 작업 시작 선언 (다른 팀원에게 '작업 중'으로 보임)
#    … public/index.html 수정 …
npm run v:save -- patch "바뀐 내용"        # 3. 다음 버전으로 저장 (patch 작은 수정 · minor 새 기능 · major 전면 개편)
npm run v:restore -- v.1.1.3              # (필요할 때) 예전 버전으로 되돌리기
```

저장한 버전을 **사이트에 반영**하려면 GitHub에 push합니다(1~2분 뒤 자동 배포):

```bash
git status                                 # 바뀐 파일 확인
git add public version-collection          # 고친 파일만 골라서 (git add -A 금지)
git commit -m "v.X.Y.Z: 바뀐 내용"
git push
```

- 커밋 전에 `.env`·키 파일이 섞이지 않았는지 확인하세요(규칙: `/home/ubuntu/CLAUDE.md`).
- 사이트: https://aiclaude1004-arch.github.io/olivebio/ · 저장소: https://github.com/aiclaude1004-arch/olivebio
- push 키는 임상민 계정에만 있습니다. 다른 계정에서 push가 안 되면 임상민에게 부탁하거나 저장소 Collaborator로 초대받으세요.

- **고치는 파일은 `public/index.html` 하나뿐**입니다. `version-collection/`의 파일은 기록이라 고치지 않습니다(읽기 전용).
- 버전 기록: [version-collection/CHANGELOG.md](version-collection/CHANGELOG.md)
- 사진은 `public/img/`에 **새 파일로 추가**만 합니다(예전 버전이 기존 사진을 참조).
- Claude Code로 작업하면 `CLAUDE.md`를 자동으로 읽고 이 순서를 따릅니다.

## 내용 고치기 (`public/index.html` 안)
| 무엇 | 어디 |
|---|---|
| Team / Product / Contests (한국어) | `CONTENT` 객체 |
| 같은 내용의 영어 | `CONTENT_EN` 객체 — 한국어를 고치면 함께 고치기 |
| 화면 고정 문구 | HTML 텍스트 + `data-en="영어"` 속성 |
| Developer(터미널) 테마 색 | `<style>` 안 `html[data-mode="dev"]` 규칙 |
| 팀 사진 속 사람 위치 | `CONTENT.teamPhoto.people`의 `x`, `w` (%) |
| 팀원 자유 소개 | `CONTENT.team[].intro` (+ `CONTENT_EN.team[].intro`) — 줄바꿈은 `\n` |
| 메인 문구 [프로젝트] | `CONTENT.defaultProject` (+ `CONTENT_EN.projectAlias`) |
| 숨길 메인 이미지(마스코트 숨이) | `CONTENT.product.mascot` → `public/img/sumi.svg` |

링크 옵션: `?lang=en` 영어로 열기 · `?mode=dev` Developer 모드로 열기

## Supabase
v.1.3.0에서 '현황 공유' 탭을 없애면서 Supabase 연결도 뺐습니다. `supabase/schema.sql`은 예전 설계 기록으로만 남아 있고, 지금 사이트는 사용하지 않습니다.

## 로컬 미리보기
```bash
npm start   # http://127.0.0.1:8080
```
