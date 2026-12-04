#!/usr/bin/env node
'use strict';
// OliveBio 홈페이지 버전 관리 도우미 (외부 패키지 없음)
//
//   npm run v:status                       지금 버전, 작업 중인 사람, 저장 안 된 변경이 있는지
//   npm run v:start  -- "할 작업"           작업 시작 선언 (다른 팀원에게 '작업 중' 표시)
//   npm run v:save   -- patch "바뀐 내용"   public/index.html을 다음 버전으로 저장 (patch | minor | major)
//   npm run v:restore -- v.1.1.3           예전 버전을 public/index.html로 되돌림
//
// 규칙: public/index.html만 고치고, version-collection/의 파일은 절대 고치지 않는다(기록 보존).
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const LIVE = path.join(ROOT, 'public', 'index.html');
const DIR = path.join(ROOT, 'version-collection');
const LOG = path.join(DIR, 'CHANGELOG.md');
const LOCK = path.join(ROOT, '.wip.json');
const CUR_RE = /^현재 `public\/index\.html` = \*\*(v\.\d+\.\d+\.\d+|수정 중[^*]*)\*\*.*$/m;

const me = os.userInfo().username;
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // KST
const die = msg => { console.error('✖ ' + msg); process.exit(1); };
const ok = msg => console.log('✔ ' + msg);

// 이미지 경로: public 안에서는 img/…, 스냅샷(version-collection) 안에서는 ../public/img/…
const toSnap = s => s.replace(/(["'(])img\//g, '$1../public/img/');
const toLive = s => s.replace(/(["'(])\.\.\/public\/img\//g, '$1img/');

const parse = v => (v.match(/^v\.(\d+)\.(\d+)\.(\d+)$/) || []).slice(1).map(Number);
const cmp = (a, b) => { const x = parse(a), y = parse(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
const versions = () => fs.readdirSync(DIR).map(f => f.match(/^(v\.\d+\.\d+\.\d+)\.html$/)).filter(Boolean).map(m => m[1]).sort(cmp);
const snapPath = v => path.join(DIR, v + '.html');
const live = () => fs.readFileSync(LIVE, 'utf8');
const matchLive = () => { const s = toSnap(live()); return versions().filter(v => fs.readFileSync(snapPath(v), 'utf8') === s).pop() || null; };
const lock = () => { try { return JSON.parse(fs.readFileSync(LOCK, 'utf8')); } catch { return null; } };
function bump(v, kind) {
  const [a, b, c] = parse(v);
  if (kind === 'major') return `v.${a + 1}.0.0`;
  if (kind === 'minor') return `v.${a}.${b + 1}.0`;
  if (kind === 'patch') return `v.${a}.${b}.${c + 1}`;
  die('버전 종류는 patch | minor | major 중 하나입니다.');
}
function setCurrent(label) {
  let log = fs.readFileSync(LOG, 'utf8');
  const line = `현재 \`public/index.html\` = **${label}** (자동 갱신: scripts/version.js)`;
  log = CUR_RE.test(log) ? log.replace(CUR_RE, line) : log.replace(/\n\|/, `\n${line}\n\n|`);
  fs.writeFileSync(LOG, log);
}
const cell = s => String(s).replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ');

const [cmd, ...args] = process.argv.slice(2);

if (!cmd || cmd === 'status') {
  const vs = versions(), cur = matchLive(), lk = lock();
  console.log(`\nOliveBio 홈페이지 버전 상태`);
  console.log(`  최신 버전     : ${vs[vs.length - 1] || '(없음)'}`);
  console.log(`  public 상태   : ${cur ? cur + ' 과 같음 (저장 안 된 변경 없음)' : '⚠ 마지막 저장 이후 수정됨 — 작업이 끝났으면 v:save 하세요'}`);
  console.log(`  작업 중       : ${lk ? `${lk.user} — "${lk.note}" (${lk.since} 시작)` : '없음'}`);
  console.log(`\n  다음 버전 후보: patch ${bump(vs[vs.length - 1], 'patch')} · minor ${bump(vs[vs.length - 1], 'minor')} · major ${bump(vs[vs.length - 1], 'major')}`);
  console.log(`\n  작업 시작: npm run v:start -- "할 작업"   ·   저장: npm run v:save -- patch "바뀐 내용"\n`);
  process.exit(0);
}

if (cmd === 'start') {
  const note = args.filter(a => a !== '--force').join(' ').trim() || '작업';
  const lk = lock();
  if (lk && lk.user !== me && !args.includes('--force'))
    die(`${lk.user} 님이 작업 중입니다: "${lk.note}" (${lk.since})\n  먼저 그 팀원과 이야기하세요. 정말 이어받으려면 --force`);
  fs.writeFileSync(LOCK, JSON.stringify({ user: me, note, since: new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) }, null, 2) + '\n');
  ok(`작업 시작: "${note}" — 끝나면 npm run v:save -- patch "바뀐 내용"`);
  if (!matchLive()) console.log('  ⚠ public/index.html에 아직 저장 안 된 변경이 있습니다. 이전 작업자의 것인지 확인하세요.');
  process.exit(0);
}

if (cmd === 'save') {
  const [kind, ...rest] = args;
  const note = rest.join(' ').trim();
  if (!['patch', 'minor', 'major'].includes(kind) || !note)
    die('사용법: npm run v:save -- patch "바뀐 내용"   (patch: 작은 수정 · minor: 새 기능 · major: 전면 개편)');
  const lk = lock();
  if (lk && lk.user !== me) die(`${lk.user} 님이 작업 중입니다("${lk.note}"). 그 팀원이 저장하거나, 협의 후 v:start --force 로 이어받으세요.`);
  const same = matchLive();
  if (same) die(`public/index.html이 이미 ${same} 과 같습니다. 바뀐 게 없어요.`);
  const vs = versions(), next = bump(vs[vs.length - 1], kind);
  if (fs.existsSync(snapPath(next))) die(`${next} 파일이 이미 있습니다.`);
  fs.writeFileSync(snapPath(next), toSnap(live()));
  fs.chmodSync(snapPath(next), 0o444); // 기록 보존: 읽기 전용
  let log = fs.readFileSync(LOG, 'utf8').replace(/\s*$/, '\n');
  log += `| ${next} | ${today()} | ${me} | ${cell(note)} |\n`;
  fs.writeFileSync(LOG, log);
  setCurrent(next);
  try { fs.unlinkSync(LOCK); } catch {}
  ok(`${next} 저장 완료 → version-collection/${next}.html, CHANGELOG 기록, 작업 중 표시 해제`);
  process.exit(0);
}

if (cmd === 'restore') {
  const [v] = args;
  if (!v || !fs.existsSync(snapPath(v))) die(`없는 버전입니다. 있는 버전: ${versions().join(', ')}`);
  if (!matchLive() && !args.includes('--force'))
    die('public/index.html에 저장 안 된 변경이 있습니다. 먼저 v:save 하거나, 버려도 되면 --force');
  fs.writeFileSync(LIVE, toLive(fs.readFileSync(snapPath(v), 'utf8')));
  setCurrent(v);
  ok(`public/index.html ← ${v} 로 되돌렸습니다. (새 버전을 만들지 않음 · 이어서 고치면 v:save 로 다음 버전이 됩니다)`);
  process.exit(0);
}

die(`모르는 명령: ${cmd}  (status | start | save | restore)`);
