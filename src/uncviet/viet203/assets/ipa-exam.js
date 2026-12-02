/* VIET 203 — scenario-based IPA exam engine (Huy Phung · Open Vietnamese · code MIT).
   Protocol of ipa-203-a (Form A, Summer module), generalised 2026-11-30 so the final and its practice form run the
   same code. A page sets window.EXAM (content, keys, texts) and loads this file plus ipa-exam.css.
   Flow: welcome → info → instructions + pledge → mic → Part 1 (timed; letter, text B, voicemail ≤ 2 plays) →
   Part 2 (recorded/TTS turns, 3-s countdown, auto-record, no retakes) → Part 3 (timed letter, paste blocked) →
   results → ZIP (answers, transcripts, audio, integrity log, instructor_report.html).
   EXAM.practice: no one-attempt lock, plus a feedback screen (keys, model answers, model letter, rubrics).
   ?preview: try a real exam without locking it.
   Audio: EXAM.audioBase + voicemail.mp3 / turn-N.mp3 / model-N.mp3 (missing file → browser voice).
   Recording list: _source/viet203/make-recording-script.js reads window.EXAM from the page. */
(function () {
const X = window.EXAM;
const P = X.partner;
const LETTER = X.letter, A_ITEMS = X.A.items, A_KEY = X.A.key, B_ITEMS = X.B, C_ITEMS = X.C.items, D_ITEMS = X.D, E_ITEMS = X.E, RP = X.RP;
const W_MIN = X.P3.min, W_REQ = X.P3.req, VM_MAX = 2;
const PREVIEW = /[?&]preview\b/.test(location.search);
const NOLOCK = PREVIEW || X.practice;
const SEC_LIMIT = { part1: X.limits.part1 * 60, part3: X.limits.part3 * 60 };
const AUD = name => X.audioBase + name;
const VM_FILE = AUD('voicemail.mp3');
const RP_AUDIO = RP.map((_, i) => AUD('turn-' + (i + 1) + '.mp3'));
const SHORT = X.practice ? 'Thi thử' : 'Thi cuối kỳ';

// ─── STATE ───────────────────────────────────────────────────────────────────
const S = window.S = {
  screen: 'welcome', name: '', section: '', pledged: false,
  p1a: Array(A_ITEMS.length).fill(''), p1b_tf: Array(B_ITEMS.length).fill(''), p1b_cor: Array(B_ITEMS.length).fill(''),
  p1c: Array(C_ITEMS.length).fill(''), p1d: Array(D_ITEMS.length).fill(''), p1e: Array(E_ITEMS.length).fill(''),
  vmPlays: 0, vmPlaying: false,
  ri: 0, rState: 'tts', cdown: 3, timeLeft: 0, totalTime: 0,
  curTr: '', finalTr: '', responses: [],
  audioChunks: [], audioBlobs: [], audioURLs: [],
  stream: null, recorder: null, recog: null, timerInterval: null, cdInterval: null,
  writing: '', selfCheck: {},
  secDeadline: { part1: 0, part3: 0 }, secTimer: { part1: null, part3: null },
  integrityFlags: [], pasteAttempts: 0, tabSwitches: 0, largeInserts: 0,
};
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ─── ACADEMIC INTEGRITY LOG ──────────────────────────────────────────────────
const EXAM_SCREENS = ['part1', 'part2intro', 'part2', 'part3'];
function flagIntegrity(type, detail) {
  S.integrityFlags.push({ type, at: new Date().toISOString(), detail: detail || '', screen: S.screen });
  if (type === 'paste_blocked' || type === 'drop_blocked') S.pasteAttempts++;
  if (type === 'tab_switch') S.tabSwitches++;
  if (type === 'large_insert') S.largeInserts++;
  showIntegrityToast(type);
}
function showIntegrityToast(type) {
  const msgs = {
    paste_blocked: '⚠ Dán văn bản không được phép trong bài thi này.',
    drop_blocked: '⚠ Kéo-thả văn bản không được phép trong bài thi này.',
    tab_switch: '⚠ Đã ghi nhận: bạn rời khỏi tab bài thi.',
    large_insert: '⚠ Phát hiện văn bản được chèn bất thường nhanh.',
    section_timeout: '⏱ Hết giờ — bài đã được lưu.',
    devtools_shortcut: '⚠ Công cụ dành cho nhà phát triển bị tắt trong bài thi.',
    blocked_shortcut: '⚠ Phím tắt này bị tắt trong bài thi.',
    right_click: '⚠ Chuột phải bị tắt trong bài thi.',
  };
  let el = document.getElementById('integrity-toast');
  if (!el) { el = document.createElement('div'); el.id = 'integrity-toast'; el.className = 'integrity-toast'; document.body.appendChild(el); }
  el.textContent = msgs[type] || '⚠ Hoạt động bất thường đã được ghi nhận.';
  el.classList.add('show');
  clearTimeout(window._toastT);
  window._toastT = setTimeout(() => el.classList.remove('show'), 2600);
}
function blockPaste(e) { e.preventDefault(); flagIntegrity('paste_blocked'); return false; }
function blockDrop(e) { e.preventDefault(); flagIntegrity('drop_blocked'); return false; }
function watchLargeInsert(e, prevLen) {
  const val = e.target.value || '', delta = val.length - prevLen;
  if (delta > 25 && (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop' || !e.inputType)) flagIntegrity('large_insert', `+${delta} chars in one input event`);
  return val.length;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && EXAM_SCREENS.includes(S.screen)) flagIntegrity('tab_switch'); });
// Right-click and developer-tool / view-source / save / print shortcuts. The real exam blocks them on every
// screen; the practice only during Parts 1–3. e.code (physical key) catches Mac ⌘⌥ combos, where ⌥ changes e.key.
// Blocked attempts during the exam go into the integrity log. (The browser menu can still open the tools: no web
// page can fully disable them, so the log is the safeguard.)
const STRICT = !X.practice;
const guarded = () => STRICT || EXAM_SCREENS.includes(S.screen);
document.addEventListener('keydown', e => {
  if (!guarded()) return;
  const mod = e.ctrlKey || e.metaKey, c = e.code || '', k = (e.key || '').toLowerCase();
  const devtools = k === 'f12' || c === 'F12'
    || (mod && (e.shiftKey || e.altKey) && ['KeyI', 'KeyJ', 'KeyC', 'KeyK'].includes(c))   // Ctrl+Shift+I/J/C/K · ⌘⌥I/J/C
    || (mod && c === 'KeyU');                                                               // view source (Ctrl+U · ⌘⌥U)
  const other = mod && !e.shiftKey && !e.altKey && (c === 'KeyS' || c === 'KeyP');           // save page · print
  if (!devtools && !other) return;
  e.preventDefault(); e.stopPropagation();
  if (EXAM_SCREENS.includes(S.screen)) flagIntegrity(devtools ? 'devtools_shortcut' : 'blocked_shortcut', (mod ? (e.metaKey ? '⌘' : 'Ctrl') + (e.altKey ? '⌥' : '') + (e.shiftKey ? '⇧' : '') + '+' : '') + (c || e.key));
  else showIntegrityToast(devtools ? 'devtools_shortcut' : 'blocked_shortcut');
}, true);
document.addEventListener('contextmenu', e => { if (guarded()) { e.preventDefault(); showIntegrityToast('right_click'); } }, true);
document.addEventListener('copy', e => {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed) return;
  let node = sel.anchorNode;
  while (node) { if (node.classList && node.classList.contains('no-copy')) { e.preventDefault(); return; } node = node.parentElement; }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
    const f = document.activeElement;
    if (f && (f.tagName === 'TEXTAREA' || f.tagName === 'INPUT')) return;
    if (document.querySelector('.no-copy')) e.preventDefault();
  }
});
document.addEventListener('paste', e => { if (EXAM_SCREENS.includes(S.screen) && e.target.matches && e.target.matches('textarea,input[type=text]')) blockPaste(e); }, true);
document.addEventListener('drop', e => { if (EXAM_SCREENS.includes(S.screen) && e.target.matches && e.target.matches('textarea,input[type=text]')) blockDrop(e); }, true);

// ─── TTS / AUDIO ─────────────────────────────────────────────────────────────
let _clip = null;
function ttsSpeak(text, onDone) {
  speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'vi-VN'; utt.rate = 0.80; utt.pitch = 1.0;
  const vi = speechSynthesis.getVoices().find(v => v.lang.startsWith('vi'));
  if (vi) utt.voice = vi;
  const maxMs = Math.max(text.length * 130, 4500);
  let done = false;
  const guard = setTimeout(() => { if (!done) { done = true; onDone(); } }, maxMs);
  utt.onend = () => { if (!done) { done = true; clearTimeout(guard); onDone(); } };
  utt.onerror = () => { if (!done) { done = true; clearTimeout(guard); onDone(); } };
  speechSynthesis.speak(utt);
}
// Stopping a clip must stay silent. Clearing src fires 'error' and rejects a pending play(); without the
// `stopped` guard those fell back to the browser voice, so the voicemail was read aloud in Part 2 (fixed 2026-12-02).
function stopClip() {
  if (_clip) {
    const a = _clip; _clip = null;
    a.stopped = true; a.onended = a.onerror = null;
    a.pause(); a.removeAttribute('src'); a.load();
  }
  speechSynthesis.cancel();
}
function playClip(file, text, onDone, tapBtnId) {
  stopClip();
  if (!file) { ttsSpeak(text, onDone); return; }
  const audio = new Audio(file);
  _clip = audio;
  let fired = false;
  const live = () => !fired && !audio.stopped && _clip === audio;
  const done = () => { if (live()) { fired = true; _clip = null; onDone(); } };
  const fallback = () => { if (live()) { fired = true; _clip = null; ttsSpeak(text, onDone); } };   // only for a missing / unplayable file
  audio.onended = done;
  audio.onerror = fallback;
  audio.play().catch(() => {
    if (!live()) return;
    const btn = tapBtnId && document.getElementById(tapBtnId);
    if (btn) {
      btn.style.display = 'inline-flex';
      btn.onclick = () => { btn.style.display = 'none'; audio.play().catch(fallback); };
    } else fallback();
  });
}

// ─── RECORDING ───────────────────────────────────────────────────────────────
async function askMic() { try { S.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); return true; } catch (e) { return false; } }
function startRecording() {
  S.curTr = ''; S.finalTr = ''; S.audioChunks = [];
  if (S.stream) {
    try { S.recorder = new MediaRecorder(S.stream, { mimeType: 'audio/webm' }); }
    catch (e) { try { S.recorder = new MediaRecorder(S.stream); } catch (e2) { S.recorder = null; } }
    if (S.recorder) {
      S.recorder.ondataavailable = e => { if (e.data && e.data.size > 0) S.audioChunks.push(e.data); };
      S.recorder.onstop = () => {
        if (S.audioChunks.length > 0) {
          const blob = new Blob(S.audioChunks, { type: S.recorder.mimeType || 'audio/webm' });
          S.audioBlobs.push(blob); S.audioURLs.push(URL.createObjectURL(blob));
        } else { S.audioBlobs.push(null); S.audioURLs.push(null); }
      };
      S.recorder.start(200);
    } else { S.audioBlobs.push(null); S.audioURLs.push(null); }
  } else { S.audioBlobs.push(null); S.audioURLs.push(null); }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    S.recog = new SR();
    S.recog.continuous = true; S.recog.interimResults = true; S.recog.lang = 'vi-VN';
    S.recog.onresult = e => {
      let fin = '', int = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' ';
        else int += e.results[i][0].transcript;
      }
      S.finalTr += fin; S.curTr = S.finalTr + int;
      const el = document.getElementById('trbox');
      if (el) { el.textContent = S.curTr || 'Đang nghe…'; el.className = 'tr-box'; }
    };
    S.recog.onerror = () => {};
    try { S.recog.start(); } catch (e) {}
  }
}
function stopRecording() {
  if (S.recog) { try { S.recog.stop(); } catch (e) {} }
  if (S.recorder && S.recorder.state !== 'inactive') { try { S.recorder.stop(); } catch (e) {} }
  S.curTr = S.finalTr.trim() || S.curTr;
}

// ─── SECTION TIMERS ──────────────────────────────────────────────────────────
function startSectionTimer(key, onExpire) {
  clearInterval(S.secTimer[key]);
  S.secDeadline[key] = Date.now() + SEC_LIMIT[key] * 1000;
  const tick = () => {
    const leftMs = S.secDeadline[key] - Date.now();
    updateSectionTimerUI(key, leftMs);
    if (leftMs <= 0) { clearInterval(S.secTimer[key]); onExpire(); }
  };
  tick();
  S.secTimer[key] = setInterval(tick, 250);
}
function stopSectionTimer(key) { clearInterval(S.secTimer[key]); }
function updateSectionTimerUI(key, leftMs) {
  const el = document.getElementById(key + '-timer');
  if (!el) return;
  const s = Math.max(0, Math.ceil(leftMs / 1000));
  el.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  el.className = 'sec-timer' + (s <= 60 ? ' danger' : s <= 300 ? ' warn' : '');
}

// ─── PART 2 TURN FLOW ────────────────────────────────────────────────────────
function startTimer(sec) {
  S.totalTime = sec * 1000; S.timeLeft = S.totalTime;
  clearInterval(S.timerInterval);
  S.timerInterval = setInterval(() => {
    S.timeLeft -= 100; updateTimerUI();
    if (S.timeLeft <= 0) { clearInterval(S.timerInterval); handleTimerEnd(); }
  }, 100);
}
function updateTimerUI() {
  const pct = Math.max(0, S.timeLeft / S.totalTime * 100), secs = Math.ceil(S.timeLeft / 1000);
  const c = pct > 50 ? '#27AE60' : pct > 25 ? '#F39C12' : '#E74C3C';
  const fill = document.getElementById('timer-fill'), num = document.getElementById('timer-num');
  if (fill) { fill.style.width = pct + '%'; fill.style.background = c; }
  if (num) { num.textContent = secs + 's'; num.style.color = c; }
}
function handleTimerEnd() { stopRecording(); S.rState = 'advancing'; render(); setTimeout(advanceTurn, 1400); }
function doneSpeaking() { clearInterval(S.timerInterval); stopRecording(); S.rState = 'advancing'; render(); setTimeout(advanceTurn, 1100); }
function advanceTurn() {
  S.responses.push(S.curTr || S.finalTr || '');
  if (S.ri < RP.length - 1) { S.ri++; S.rState = 'tts'; S.curTr = ''; S.finalTr = ''; render(); beginTurn(); }
  else enterPart3();
}
function beginTurn() { S.rState = 'tts'; playClip(RP_AUDIO[S.ri], RP[S.ri].tts, startCountdown, 'tap-play-btn'); }
function startCountdown() {
  S.rState = 'countdown'; S.cdown = 3; render();
  S.cdInterval = setInterval(() => {
    S.cdown--;
    if (S.cdown <= 0) {
      clearInterval(S.cdInterval);
      S.rState = 'recording'; render();
      startRecording(); startTimer(RP[S.ri].time);
    } else {
      const el = document.getElementById('cdnum');
      if (el) { el.textContent = S.cdown; el.style.animation = 'none'; void el.offsetHeight; el.style.animation = ''; }
    }
  }, 1000);
}

// ─── PART 1 HELPERS ──────────────────────────────────────────────────────────
function collectPart1() {
  const v = id => { const el = document.getElementById(id); return el ? el.value : null; };
  A_ITEMS.forEach((_, i) => { const x = v('a' + i); if (x !== null) S.p1a[i] = x; });
  B_ITEMS.forEach((_, i) => {
    const t = document.querySelector(`input[name="tf${i}"]:checked`); if (t) S.p1b_tf[i] = t.value;
    const c = v('cor' + i); if (c !== null) S.p1b_cor[i] = c;
  });
  C_ITEMS.forEach((_, i) => { const x = v('c' + i); if (x !== null) S.p1c[i] = x; });
  D_ITEMS.forEach((_, i) => { const x = v('d' + i); if (x !== null) S.p1d[i] = x; });
  E_ITEMS.forEach((_, i) => { const x = v('e' + i); if (x !== null) S.p1e[i] = x; });
}
function playVoicemail() {
  if (S.vmPlaying || S.vmPlays >= VM_MAX) return;
  collectPart1();
  S.vmPlays++; S.vmPlaying = true; renderVM();
  playClip(VM_FILE, X.voicemail.text, () => { S.vmPlaying = false; renderVM(); }, 'vm-tap');
}
function vmHTML() {
  const left = VM_MAX - S.vmPlays;
  return `<div class="vm-icon">📱</div>
    <div class="vm-meta"><strong>${X.voicemail.title}</strong><br>
      <span style="color:var(--gray)">Nghe tối đa ${VM_MAX} lần. Không có lời thoại (transcript).</span>
      <div class="vm-plays">${S.vmPlaying ? '🔊 Đang phát…' : 'Còn ' + left + ' lần nghe · ' + left + ' play' + (left === 1 ? '' : 's') + ' left'}</div></div>
    <button class="btn btn-blue" onclick="playVoicemail()" ${S.vmPlaying || left <= 0 ? 'disabled' : ''}>▶ Nghe tin nhắn</button>
    <button id="vm-tap" class="btn btn-ghost" style="display:none;font-size:13px">▶ Bấm để phát / Tap to play</button>`;
}
function renderVM() { const el = document.getElementById('vm-box'); if (el) el.innerHTML = vmHTML(); }
function collectWriting() { const el = document.getElementById('writing'); if (el) S.writing = el.value; }
function wordCount(txt) { return txt.trim().split(/\s+/).filter(w => w.length > 0).length; }

// ─── AUTO-SCORING ────────────────────────────────────────────────────────────
function scoreP1() {
  const a = S.p1a.filter((x, i) => x && x === A_KEY[i]).length;
  const b = S.p1b_tf.filter((x, i) => x && x === B_ITEMS[i][1]).length;
  const c = S.p1c.filter((x, i) => x && x === C_ITEMS[i][2]).length;
  return { a, b, c, auto: a + b + c };
}
const KW = {
  register: ['dạ', 'ạ'].concat(X.kw.register),
  past: ['đã', 'vừa rồi', 'mùa hè vừa rồi'],
  seq: ['trước hết', 'trước tiên', 'sau đó', 'rồi', 'ngoài ra', 'đặc biệt', 'cuối cùng', 'tuy nhiên'],
  future: ['sẽ', 'định', 'nếu', 'mùa hè sau'],
  food: ['tô', 'bát', 'dĩa', 'đĩa', 'ly', 'cốc', 'không lấy', 'ít đường', 'để riêng', 'dị ứng', 'món chay', 'ăn chay', 'giòn', 'thơm', 'cay', 'ngọt', 'mềm', 'không những', 'mà còn', 'thay vào đó'],
  advice: ['nên', 'không nên', 'khiến cho', 'làm cho', 'dẫn đến', 'miễn là', 'giảm căng thẳng', 'vận động', 'tập thể dục', 'ngủ sớm', 'sức khỏe', 'nếu anh là em', 'nếu chị là em'],
  interact: ['được không', 'phải không', 'bao giờ', 'khi nào'].concat(X.kw.interact),
};
function calcScores(rs) {
  const all = ' ' + rs.join(' ').toLowerCase() + ' ';
  const has = k => new RegExp('(^|[^\\p{L}])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])', 'u').test(all);
  const out = {};
  Object.keys(KW).forEach(g => { out[g] = KW[g].filter(has); });
  out.avgW = Math.round(rs.reduce((s, r) => s + r.trim().split(/\s+/).filter(w => w.length > 0).length, 0) / Math.max(rs.length, 1));
  out.turnsAnswered = rs.filter(r => r.trim().split(/\s+/).length >= 5).length;
  return out;
}

// ─── RUBRICS (shared by the instructor report and the practice feedback) ─────
const P2B = [
  ['Hoàn thành nhiệm vụ · Task completion', 'Each turn does its job (see 🎯 per turn)', [['5–6', `all ${RP.length} functions done, with detail`], ['3–4', 'most turns done; some thin'], ['0–2', 'several turns missing or off task']]],
  ['Độ trôi chảy · Fluency', '', [['5–6', 'connected sentences, few long pauses'], ['3–4', 'short sentences, some pauses and restarts'], ['0–2', 'single words or memorised lines']]],
  ['Từ vựng · Vocabulary across Bài 1–3', '', [['5–6', 'topic words from all three modules, used accurately'], ['3–4', 'enough words to get meaning across; some gaps'], ['0–2', 'very limited; English fills gaps']]],
  ['Ngữ pháp · Grammar', 'đã/sẽ · trình tự · cho + số + đơn vị · khiến cho / nên / miễn là', [['5–6', 'targets used correctly in context'], ['3–4', 'targets attempted; errors don’t block meaning'], ['0–2', 'few targets; errors block meaning']]],
  ['Tương tác & xưng hô · Interaction & register', `${P.pair} · dạ / ạ · ask back · handles the problem turn`, [['5–6', `consistent ${P.pair}, polite particles, asks back, negotiates`], ['3–4', 'mostly appropriate; little asking back'], ['0–2', 'mixed or wrong pronouns; no interaction']]],
];
const P3B = [
  ['Hoàn thành nhiệm vụ · Task completion', `${W_REQ.length} content points · ≥ ${W_MIN} words`, 8, [['7–8', `all ${W_REQ.length} points, developed; uses the voicemail and text 2`], ['5–6', 'most points, some thin'], ['3–4', 'about half the points'], ['0–2', 'off task or under half']]],
  ['Từ vựng & biểu đạt · Vocabulary', '', 8, [['7–8', 'varied, precise words from Bài 1–3 and letter phrases'], ['5–6', 'adequate, some repetition'], ['3–4', 'basic; gaps'], ['0–2', 'very limited']]],
  ['Ngữ pháp & cấu trúc · Grammar', '', 8, [['7–8', 'accurate; ≥ 3 course structures (không những … mà còn, khiến cho, nếu … thì, miễn là, Về / Còn … thì …)'], ['5–6', 'mostly accurate; 2 structures'], ['3–4', 'frequent errors; meaning mostly clear'], ['0–2', 'errors block meaning']]],
  ['Bố cục & xưng hô · Letter form & register', '', 6, [['5–6', `all letter parts; ${P.pair} throughout; warm tone; connectors`], ['3–4', 'most parts; minor register slips'], ['0–2', 'not a letter, or wrong register']]],
];
const bandList = bands => bands.map(b => `<div><strong>${b[0]}</strong> — ${b[1]}</div>`).join('');

// ─── DOWNLOAD ─────────────────────────────────────────────────────────────────
function blobToBase64(blob) { return new Promise(res => { const r = new FileReader(); r.onloadend = () => res(r.result); r.readAsDataURL(blob); }); }
async function downloadSubmission() {
  const btn = document.getElementById('dl-btn'), status = document.getElementById('dl-status');
  if (btn) btn.disabled = true;
  if (status) { status.style.display = 'block'; status.textContent = 'Đang tạo file ZIP…'; }
  try {
    const zip = new JSZip();
    const safe = (S.name || 'Student').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9]/g, '_');
    const ext = S.audioBlobs.find(b => b)?.type?.includes('ogg') ? 'ogg' : 'webm';
    const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const base = `VIET203_${X.form}_${safe}`;
    const head = t => `VIET 203 — ${X.titleEn} (${X.scenario}) — ${t}\nStudent: ${S.name || 'Unknown'} | Section: ${S.section || '—'} | Date: ${now}\n\n`;
    const p1 = scoreP1();

    let t = head('Part 1 Answers');
    t += `=== A (Words in context) — auto ${p1.a}/${A_ITEMS.length} ===\n`;
    A_ITEMS.forEach((it, i) => { t += `${i + 1}. ${it[0]}: ${S.p1a[i] || '[blank]'} ${S.p1a[i] === A_KEY[i] ? '✓' : '✗ (' + A_KEY[i] + ')'}\n`; });
    t += `\n=== B (True/False + correction) — T/F auto ${p1.b}/${B_ITEMS.length} ===\n`;
    B_ITEMS.forEach((it, i) => { t += `${i + 1}. [${S.p1b_tf[i] || '__'}] ${it[0]}  (key ${it[1]})\n   Correction / evidence: ${S.p1b_cor[i] || '—'}\n`; });
    t += `\n=== C (${X.C.title}) — auto ${p1.c}/${C_ITEMS.length} ===\n`;
    C_ITEMS.forEach((it, i) => { t += `${i + 1}. ${it[0]}\n   ${S.p1c[i] || '[blank]'} ${S.p1c[i] === it[2] ? '✓' : '✗ (key: ' + it[2] + ')'}\n`; });
    t += `\n=== D (Voicemail; played ${S.vmPlays}×) ===\n`;
    D_ITEMS.forEach((it, i) => { t += `${i + 1}. ${it[0]}\n   ${S.p1d[i] || '[blank]'}\n`; });
    t += `\n=== E (Inference) ===\n`;
    E_ITEMS.forEach((it, i) => { t += `${i + 1}. ${it[0]}\n   ${S.p1e[i] || '[blank]'}\n\n`; });
    zip.file(`${base}_Part1.txt`, t);

    let p2 = head('Part 2 Speaking Transcripts');
    RP.forEach((q, i) => { p2 += `Turn ${i + 1} (${q.mod}) — ${q.vi.replace(/\n+/g, ' ')}\nTranscript: ${S.responses[i] || '[no response]'}\n\n`; });
    zip.file(`${base}_Part2_Transcripts.txt`, p2);
    S.audioBlobs.forEach((blob, i) => { if (blob) zip.file(`${base}_Part2_Turn${String(i + 1).padStart(2, '0')}.${ext}`, blob); });
    zip.file(`${base}_Part3_Letter.txt`, head('Part 3 Letter') + `Words: ${wordCount(S.writing)}\n\n${S.writing || '[blank]'}`);

    let it = head('Academic Integrity Log');
    it += `Pledge accepted: ${S.pledged ? 'Yes' : 'No'}\nPaste/drop attempts blocked: ${S.pasteAttempts}\nTab switches during exam: ${S.tabSwitches}\nLarge sudden text insertions flagged: ${S.largeInserts}\nVoicemail plays: ${S.vmPlays}/${VM_MAX}\n${X.practice ? 'PRACTICE EXAM\n' : PREVIEW ? 'PREVIEW MODE (not a real attempt)\n' : ''}\n`;
    it += S.integrityFlags.length ? '=== Event Log ===\n' + S.integrityFlags.map(f => `[${f.at}] ${f.type} (${f.screen})${f.detail ? ' — ' + f.detail : ''}`).join('\n') : 'No flagged events.';
    zip.file(`${base}_IntegrityLog.txt`, it);

    if (status) status.textContent = 'Đang tạo báo cáo giảng viên…';
    const audioURIs = await Promise.all(S.audioBlobs.map(b => b ? blobToBase64(b) : Promise.resolve(null)));
    zip.file('instructor_report.html', buildInstructorHTML(audioURIs, now));

    const content = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(content); a.download = `${base}_${X.zipName}.zip`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    if (!NOLOCK) localStorage.setItem(X.key, JSON.stringify({ name: S.name || 'Unknown', section: S.section || '', completedAt: new Date().toISOString(), dateStr: now }));
    if (status) status.textContent = '✓ File ZIP đã tải xuống' + (X.practice ? '.' : ' — vui lòng nộp bài qua Canvas.');
  } catch (e) {
    console.error(e);
    if (status) status.textContent = 'Lỗi tải xuống: ' + e.message;
  }
  if (btn) btn.disabled = false;
}

// ─── INSTRUCTOR REPORT ───────────────────────────────────────────────────────
function scoreBox(part, max) { return `<input type="number" class="sc" data-part="${part}" min="0" max="${max}" step="0.5" oninput="upd()" style="width:58px;padding:4px;border:2px solid #1A3A5C;border-radius:6px;font-size:14px;font-weight:700;text-align:center"> /${max}`; }
function bandRow(name, sub, max, part, bands) {
  return `<tr><td><strong>${name}</strong>${sub ? `<div style="font-size:11px;color:#888">${sub}</div>` : ''}
    <div style="font-size:11.5px;color:#444;margin-top:6px;line-height:1.5">${bandList(bands)}</div></td>
    <td style="white-space:nowrap;vertical-align:top">${scoreBox(part, max)}</td></tr>`;
}
function buildInstructorHTML(audioURIs, now) {
  const sc = calcScores(S.responses), p1 = scoreP1(), wc = wordCount(S.writing);
  const nAuto = A_ITEMS.length + B_ITEMS.length + C_ITEMS.length;
  const chip = (ok, txt) => `<span style="display:inline-block;margin:3px 4px 3px 0;padding:3px 10px;border-radius:12px;font-size:12px;background:${ok ? '#E8F8EF' : '#FEF3F2'};color:${ok ? '#1A7A42' : '#922B21'}">${ok ? '✓' : '✗'} ${txt}</span>`;
  const list = a => a.length ? a.join(', ') : '—';
  const flags = [
    chip(sc.register.length >= 2, `Xưng hô lễ phép (dạ/ạ…): ${list(sc.register)}`),
    chip(sc.past.length >= 1 && sc.seq.length >= 2, `Bài 1 quá khứ + trình tự: ${list(sc.past.concat(sc.seq))}`),
    chip(sc.future.length >= 2, `Bài 1 tương lai / điều kiện: ${list(sc.future)}`),
    chip(sc.food.length >= 4, `Bài 2 gọi món / tả món: ${list(sc.food)}`),
    chip(sc.advice.length >= 3, `Bài 3 lời khuyên / nhân quả: ${list(sc.advice)}`),
    chip(sc.interact.length >= 1, `Hỏi lại / tương tác: ${list(sc.interact)}`),
  ].join('');
  const turnRows = RP.map((q, i) => {
    const src = audioURIs[i] || '';
    return `<div style="padding:18px 0;border-bottom:1px solid #EEE">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
        <span style="background:#1A3A5C;color:#fff;font-size:11px;font-weight:700;padding:3px 9px;border-radius:6px">Lượt ${i + 1}</span>
        <span style="font-size:11px;font-weight:700;color:#2563A8;text-transform:uppercase">${q.mod}</span>
        <span style="font-size:12px;color:#555">🎯 ${q.target}</span>
      </div>
      <div style="background:#E8F0FA;border-left:3px solid #2563A8;border-radius:0 8px 8px 0;padding:10px 14px;margin-bottom:8px;font-size:13px;font-style:italic">${esc(q.vi.replace(/\n+/g, ' '))}</div>
      ${q.role ? `<div style="font-size:12px;color:#7A4B00;background:#FFF8E1;border-radius:6px;padding:6px 10px;margin-bottom:8px">${q.role}</div>` : ''}
      ${src ? `<audio controls src="${src}" style="width:100%;height:34px;margin-bottom:8px"></audio>` : `<p style="font-size:12px;color:#bbb">[No audio]</p>`}
      <div style="background:#F5F7FA;border-radius:8px;padding:12px 14px;font-size:13px;min-height:44px;line-height:1.6;margin-bottom:8px">${S.responses[i] ? esc(S.responses[i]) : '<span style="color:#bbb;font-style:italic">[No transcript]</span>'}</div>
      <textarea rows="2" style="width:100%;padding:8px;border:1px solid #DDD;border-radius:6px;font-size:13px;resize:vertical" placeholder="Notes for turn ${i + 1}…"></textarea>
    </div>`;
  }).join('');
  const aRows = A_ITEMS.map((it, i) => `<tr><td>${i + 1}. ${it[0]}</td><td style="font-weight:600">${esc(S.p1a[i]) || '—'}</td><td>${S.p1a[i] === A_KEY[i] ? '<span style="color:green;font-weight:700">✓</span>' : '<span style="color:red">✗ (' + A_KEY[i] + ')</span>'}</td></tr>`).join('');
  const bRows = B_ITEMS.map((it, i) => `<tr><td>${i + 1}. ${it[0]}</td><td style="text-align:center">${S.p1b_tf[i] || '—'} ${S.p1b_tf[i] === it[1] ? '<span style="color:green;font-weight:700">✓</span>' : '<span style="color:red">✗ (' + it[1] + ')</span>'}</td><td style="font-size:12px">${esc(S.p1b_cor[i]) || '—'}<div style="color:#888;margin-top:3px">Key: ${it[2]}</div></td></tr>`).join('');
  const cRows = C_ITEMS.map((it, i) => `<tr><td>${i + 1}. ${it[0]}</td><td style="font-weight:600">${esc(S.p1c[i]) || '—'}</td><td>${S.p1c[i] === it[2] ? '<span style="color:green;font-weight:700">✓</span>' : '<span style="color:red">✗ (' + it[2] + ')</span>'}</td></tr>`).join('');
  const open = (items, ans, label) => items.map((it, i) => `<div style="margin-bottom:14px"><strong style="font-size:12px;color:#1A3A5C">${label}${i + 1}. ${it[0]}</strong>
    <div style="background:#F5F7FA;padding:10px;border-radius:7px;font-size:13px;margin-top:4px;min-height:34px">${esc(ans[i]) || '<span style="color:#bbb;font-style:italic">[blank]</span>'}</div>
    <div style="font-size:12px;color:#1A7A42;margin-top:4px">Model / key: ${it[1]}</div></div>`).join('');

  return `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8">
<title>Instructor Report — ${esc(S.name || 'Student')} — VIET 203 ${X.titleEn}</title>
<style>*{box-sizing:border-box;margin:0;padding:0;font-family:'Segoe UI',system-ui,sans-serif}body{background:#F0F4FA;color:#1A2636;padding:24px 16px}.wrap{max-width:860px;margin:0 auto}.mast{background:#1A3A5C;color:#fff;border-radius:12px;padding:26px 30px;margin-bottom:14px}.sec{background:#fff;border-radius:12px;padding:24px 28px;margin-bottom:14px;box-shadow:0 2px 10px rgba(0,0,0,.07)}h2{font-size:15px;font-weight:700;color:#1A3A5C;margin-bottom:14px}h3{font-size:13px;font-weight:700;color:#1A3A5C;margin:16px 0 8px}table{width:100%;border-collapse:collapse}th{background:#E8F0FA;padding:8px 10px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#1A3A5C;text-align:left}td{padding:8px 10px;border-bottom:1px solid #EEE;font-size:13px;vertical-align:top}.warn{background:#FFF8E1;border:1px solid #FBBF24;border-radius:8px;padding:12px 16px;font-size:13px;color:#92400E;margin-bottom:14px}.tot{font-size:15px;font-weight:700;margin-top:12px}.tot span{font-size:22px;font-weight:900;color:#1A3A5C;margin-left:6px}@media print{body{background:#fff}.sec,.mast{box-shadow:none;border:1px solid #DDD;page-break-inside:avoid}audio{display:none!important}.no-print{display:none}}</style>
</head><body><div class="wrap">
<div class="mast">
  <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#A8C0D6;margin-bottom:5px">UNC Chapel Hill · AMES · Instructor Copy${X.practice ? ' · PRACTICE' : PREVIEW ? ' · PREVIEW' : ''}</div>
  <div style="font-size:20px;font-weight:800;margin-bottom:3px">VIET 203 — ${X.titleEn} (IPA) — Instructor Report</div>
  <div style="font-size:13px;color:#A8C0D6;margin-bottom:16px">${X.scenario} · ${X.scope}</div>
  <div style="display:flex;gap:24px;flex-wrap:wrap">
    <div><div style="font-size:11px;color:#A8C0D6">Student</div><strong>${esc(S.name) || '—'}</strong></div>
    <div><div style="font-size:11px;color:#A8C0D6">Section</div><strong>${esc(S.section) || '—'}</strong></div>
    <div><div style="font-size:11px;color:#A8C0D6">Date</div><strong>${now}</strong></div>
    <div><div style="font-size:11px;color:#A8C0D6">Part 1 auto-scored</div><strong>${p1.auto} / ${nAuto}</strong></div>
  </div>
</div>
<div class="warn">⚠ Auto-scores cover only the closed items (A, B true/false, C). Keyword flags in Part 2 come from the browser transcript: use them as a pointer, then listen and score with the band descriptors. For reliability, score Part 2 and Part 3 criterion by criterion, and double-score a sample of papers.</div>
<div class="sec"><h2>Academic Integrity Log</h2>
  <div style="display:flex;gap:24px;flex-wrap:wrap;margin-bottom:${S.integrityFlags.length ? '14px' : '0'}">
    <div><div style="font-size:11px;color:#888">Pledge</div><strong style="color:${S.pledged ? '#1A7A42' : '#922B21'}">${S.pledged ? 'Yes' : 'No'}</strong></div>
    <div><div style="font-size:11px;color:#888">Paste/drop blocked</div><strong style="color:${S.pasteAttempts ? '#922B21' : '#1A7A42'}">${S.pasteAttempts}</strong></div>
    <div><div style="font-size:11px;color:#888">Tab switches</div><strong style="color:${S.tabSwitches ? '#922B21' : '#1A7A42'}">${S.tabSwitches}</strong></div>
    <div><div style="font-size:11px;color:#888">Large inserts</div><strong style="color:${S.largeInserts ? '#922B21' : '#1A7A42'}">${S.largeInserts}</strong></div>
    <div><div style="font-size:11px;color:#888">Voicemail plays</div><strong>${S.vmPlays}/${VM_MAX}</strong></div>
  </div>
  ${S.integrityFlags.length ? `<div style="background:#F5F7FA;border-radius:8px;padding:10px 14px;font-size:12px;font-family:monospace;max-height:180px;overflow-y:auto">${S.integrityFlags.map(f => `[${f.at.slice(11, 19)}] ${f.type} (${f.screen})${f.detail ? ' — ' + esc(f.detail) : ''}`).join('<br>')}</div>` : ''}
</div>
<div class="sec"><h2>Part 1 — Interpretive (40 pts)</h2>
  <h3>A · Words in context — ${p1.a}/${A_ITEMS.length} (auto)</h3>
  <table><thead><tr><th>Word</th><th>Student</th><th>Result</th></tr></thead><tbody>${aRows}</tbody></table>
  <h3>B · True / False — T/F ${p1.b}/${B_ITEMS.length} (auto) + corrections /${B_ITEMS.length}</h3>
  <table><thead><tr><th>Statement</th><th>Đ/S</th><th>Correction or evidence</th></tr></thead><tbody>${bRows}</tbody></table>
  <div style="margin-top:8px;font-size:13px">Corrections / evidence (1 per item): ${scoreBox('p1', B_ITEMS.length)}</div>
  <h3>C · ${X.C.title} — ${p1.c}/${C_ITEMS.length} (auto)</h3>
  <table><thead><tr><th>Question</th><th>Student</th><th>Result</th></tr></thead><tbody>${cRows}</tbody></table>
  <h3>D · Voicemail (2 per item: 1 per detail; meaning counts, spelling doesn’t)</h3>
  ${open(D_ITEMS, S.p1d, 'D')}
  <div style="font-size:13px">D score: ${scoreBox('p1', 2 * D_ITEMS.length)}</div>
  <h3>E · Inference and register</h3>
  ${open(E_ITEMS, S.p1e, 'E')}
  <div style="font-size:13px">E score: ${scoreBox('p1', 4 * E_ITEMS.length)}</div>
  <div class="tot">Part 1 total: <span id="tot-p1" data-auto="${p1.auto}">${p1.auto}</span> /40</div>
</div>
<div class="sec"><h2>Part 2 — Interpersonal: ${X.P2.title} (30 pts)</h2>
  <div style="font-size:12px;color:#888;margin-bottom:8px">Avg ${sc.avgW} words/turn · ${sc.turnsAnswered}/${RP.length} turns ≥ 5 words</div>
  <div style="background:#E8F0FA;border-radius:8px;padding:12px 16px;margin-bottom:12px;font-size:13px"><strong>Auto-detected language (reference only):</strong><br>${flags}</div>
  ${turnRows}
  <h3>Speaking rubric</h3>
  <table><thead><tr><th>Criterion · band descriptors</th><th>Score</th></tr></thead><tbody>
  ${P2B.map(b => bandRow(b[0], b[1], 6, 'p2', b[2])).join('')}
  </tbody></table>
  <div class="tot">Part 2 total: <span id="tot-p2">—</span> /30</div>
</div>
<div class="sec"><h2>Part 3 — Presentational: ${X.P3.title} (30 pts)</h2>
  <div style="font-size:12px;color:#888;margin-bottom:8px">Word count: ${wc} ${wc >= W_MIN ? '✓' : '(min ' + W_MIN + ')'}</div>
  <div style="background:#F5F7FA;border-radius:8px;padding:14px 18px;font-size:14px;line-height:1.75;white-space:pre-wrap;min-height:80px">${S.writing ? esc(S.writing) : '<span style="color:#bbb;font-style:italic">[No response]</span>'}</div>
  <h3>Content checklist</h3>
  <ol style="font-size:13px;line-height:1.8;padding-left:20px">${W_REQ.map(r => `<li>☐ ${r}</li>`).join('')}</ol>
  <h3>Writing rubric</h3>
  <table><thead><tr><th>Criterion · band descriptors</th><th>Score</th></tr></thead><tbody>
  ${P3B.map(b => bandRow(b[0], b[1], b[2], 'p3', b[3])).join('')}
  </tbody></table>
  <div class="tot">Part 3 total: <span id="tot-p3">—</span> /30</div>
</div>
<div class="sec"><h2>Overall</h2>
  <div class="tot">Total: <span id="tot-all">—</span> /100</div>
  <textarea rows="5" style="width:100%;margin-top:12px;padding:12px;border:1px solid #DDD;border-radius:8px;font-size:14px;line-height:1.65;resize:vertical" placeholder="Strengths, areas for improvement, next steps…"></textarea>
</div>
<div class="sec no-print" style="text-align:center"><button onclick="window.print()" style="background:#1A3A5C;color:#fff;border:none;padding:12px 30px;border-radius:9px;font-size:14px;font-weight:600;cursor:pointer">🖨 Print / Save as PDF</button></div>
</div>
<script>
function upd(){
  const sum=p=>[...document.querySelectorAll('input.sc[data-part="'+p+'"]')].reduce((s,i)=>s+(parseFloat(i.value)||0),0);
  const filled=p=>[...document.querySelectorAll('input.sc[data-part="'+p+'"]')].some(i=>i.value!=='');
  const auto=parseFloat(document.getElementById('tot-p1').dataset.auto)||0;
  const p1=auto+sum('p1'), p2=sum('p2'), p3=sum('p3');
  document.getElementById('tot-p1').textContent=p1;
  document.getElementById('tot-p2').textContent=filled('p2')?p2:'—';
  document.getElementById('tot-p3').textContent=filled('p3')?p3:'—';
  document.getElementById('tot-all').textContent=p1+p2+p3;
}
<\/script>
</body></html>`;
}

// ═══════════════════════════════════════════════════════════════════════════
//  SCREENS
// ═══════════════════════════════════════════════════════════════════════════
function render() {
  const app = document.getElementById('app');
  const f = { welcome: rWelcome, info: rInfo, instructions: rInstructions, permission: rPermission, part1: rPart1, part2intro: rPart2Intro, part2: rPart2, part3: rPart3 }[S.screen] || rResults;
  app.innerHTML = f();
  window.scrollTo(0, 0);
}
const bar = (title, timerKey) => `<div class="exam-bar"><span class="etitle">VIET 203 — ${SHORT} · ${title}</span><div class="ebar-right">${timerKey ? `<span class="sec-timer" id="${timerKey}-timer">⏱ ${SEC_LIMIT[timerKey] / 60}:00</span>` : ''}<span class="emeta">${esc(S.name) || 'Sinh viên'}</span></div></div>`;

function rWelcome() {
  return `<div class="screen"><div class="card sm">
  <div class="unc-logo">University of North Carolina at Chapel Hill</div>
  <div class="unc-dept">Department of Asian and Middle Eastern Studies</div>
  <h1 class="exam-title">VIET 203 — ${X.title}</h1>
  <p class="exam-sub">${X.scenario} · Scenario-Based / IPA ${X.practice ? 'Practice' : 'Assessment'}</p>
  ${X.practice ? `<div class="integrity-box" style="background:#EEF5FB;border-color:#B9D3EE;color:#1D4E89"><strong style="color:#1D4E89">🧪 Đây là bài thi thử.</strong> Giống bài thi cuối kỳ: cùng định dạng, cùng thời gian, cùng cách chấm — nhưng tình huống khác. Cuối bài, bạn sẽ thấy <strong>đáp án, câu trả lời mẫu và thang điểm</strong>. Làm bao nhiêu lần cũng được.</div>` : ''}
  <div class="exam-details">
    <div class="detail-row"><span class="lbl">Nội dung</span><span class="val">Bài 1, 2, 3 và Bài 4 · Nhiệm vụ 3</span></div>
    <div class="detail-row"><span class="lbl">Phần 1</span><span class="val">Hiểu (${X.part1Short}) — 40 điểm · ${X.limits.part1} phút</span></div>
    <div class="detail-row"><span class="lbl">Phần 2</span><span class="val">Giao tiếp (gọi video, ${RP.length} lượt) — 30 điểm · ~15 phút · 🎙️</span></div>
    <div class="detail-row"><span class="lbl">Phần 3</span><span class="val">Trình bày (viết thư) — 30 điểm · ${X.limits.part3} phút</span></div>
    <div class="detail-row"><span class="lbl">Tổng thời gian</span><span class="val">~1 tiếng 30 phút</span></div>
    <div class="detail-row"><span class="lbl">Cần có</span><span class="val">Chrome · microphone · tai nghe</span></div>
    <div class="detail-row"><span class="lbl">Nộp bài</span><span class="val">${X.practice ? 'Không cần nộp · có thể tải file ZIP' : 'Tải file ZIP → nộp qua Canvas'}</span></div>
  </div>
  <button class="btn btn-navy btn-full" onclick="S.screen='info';render()">Bắt đầu →</button>
</div></div>`;
}
function rInfo() {
  return `<div class="screen"><div class="card sm">
  <h2 style="font-size:20px;font-weight:700;margin-bottom:5px;color:var(--navy)">Thông tin sinh viên</h2>
  <p style="font-size:13px;color:var(--gray);margin-bottom:22px">Nhập thông tin trước khi bắt đầu.</p>
  <div class="form-row">
    <div class="form-group"><label class="form-label" for="inp-name">Họ và tên *</label>
      <input class="form-input" id="inp-name" type="text" placeholder="VD: Nguyen Mai Linh" value="${esc(S.name)}" oninput="S.name=this.value"></div>
    <div class="form-group" style="max-width:110px"><label class="form-label" for="inp-sec">Lớp (Section)</label>
      <input class="form-input" id="inp-sec" type="text" placeholder="001" value="${esc(S.section)}" oninput="S.section=this.value"></div>
  </div>
  <div style="display:flex;gap:12px;margin-top:6px">
    <button class="btn btn-ghost" onclick="S.screen='welcome';render()">← Quay lại</button>
    <button class="btn btn-navy" style="flex:1;justify-content:center" onclick="goInstructions()">Tiếp tục →</button>
  </div>
</div></div>`;
}
function rInstructions() {
  return `<div class="screen"><div class="card sm">
  <h2 style="font-size:20px;font-weight:700;margin-bottom:4px;color:var(--navy)">Hướng dẫn làm bài</h2>
  <p style="font-size:13px;color:var(--gray);margin-bottom:4px">Đọc kỹ trước khi bắt đầu.</p>
  <ul class="instr-list">
    <li><span class="instr-icon">🧭</span><span><strong>Một tình huống, ba phần nối tiếp nhau.</strong> ${X.instrScenario} Những gì bạn đọc và nghe ở Phần 1, bạn sẽ dùng để nói ở Phần 2 và viết ở Phần 3.</span></li>
    <li><span class="instr-icon">📖</span><span><strong>Phần 1 (${X.limits.part1} phút):</strong> ${X.part1Instr} Nghe tin nhắn thoại <strong>tối đa 2 lần</strong>. Trả lời trên trang.</span></li>
    <li><span class="instr-icon">🎙️</span><span><strong>Phần 2:</strong> ${P.lower} gọi video cho bạn (${RP.length} lượt). Sau lời của ${P.addr} có <strong>đếm ngược 3 giây</strong>, rồi máy tự ghi âm. Bấm <strong>“Đã nói xong”</strong> để chuyển sớm. Không nghe lại, không ghi âm lại.</span></li>
    <li><span class="instr-icon">✍️</span><span><strong>Phần 3 (${X.limits.part3} phút):</strong> viết thư trả lời ${P.lower}, ít nhất ${W_MIN} từ.</span></li>
    <li><span class="instr-icon">✅</span><span><strong>Bạn được chấm về:</strong> hiểu đúng thông tin · hoàn thành từng nhiệm vụ · từ vựng và ngữ pháp của Bài 1–3 · xưng hô hợp với ${P.addr} (${P.pair}, dạ, ạ) · bố cục của lá thư.</span></li>
    <li><span class="instr-icon">⏳</span><span>Đồng hồ ở đầu trang. Hết giờ, bài tự lưu và chuyển phần.${X.practice ? '' : ' Bài thi chỉ được làm <strong>một lần</strong>.'} Dùng <strong>Chrome</strong>, đeo tai nghe.</span></li>
  </ul>
  <div class="integrity-box">
    <strong>⚠ Cam kết liêm chính học thuật / Academic Integrity</strong><br>
    ${X.practice ? 'Bài thi thật có cùng quy định: ' : 'Bài thi này '}<strong>không được phép</strong> dùng ChatGPT, Google Translate, hoặc bất kỳ công cụ AI/dịch thuật nào, cũng không được nhờ người khác. Hệ thống chặn dán (paste) văn bản, ghi nhận khi bạn rời khỏi tab, và ghi các dấu hiệu bất thường vào báo cáo cho giảng viên.
  </div>
  <label class="pledge-row">
    <input type="checkbox" id="inp-pledge">
    <span>Tôi cam kết bài làm này là sản phẩm của riêng tôi, không sử dụng AI, công cụ dịch thuật, hoặc sự trợ giúp trái phép nào khác. / I pledge this work is my own, without AI, translation tools, or unauthorized assistance.</span>
  </label>
  <div style="display:flex;gap:12px">
    <button class="btn btn-ghost" onclick="S.screen='info';render()">← Quay lại</button>
    <button class="btn btn-navy" style="flex:1;justify-content:center" onclick="goPermission()">Tôi đã hiểu →</button>
  </div>
</div></div>`;
}
function rPermission() {
  return `<div class="screen"><div class="card sm" style="text-align:center">
  <div style="font-size:52px;margin-bottom:14px">🎙️</div>
  <h2 style="font-size:20px;font-weight:700;margin-bottom:10px;color:var(--navy)">Cho phép truy cập Microphone</h2>
  <p style="font-size:14px;color:var(--gray);line-height:1.65;margin-bottom:12px">Phần 2 sẽ ghi âm câu trả lời của bạn. Audio chỉ lưu trên máy tính của bạn — không tự động tải lên.</p>
  <p style="font-size:13px;color:var(--gray);margin-bottom:24px">${X.practice ? 'Cuối bài, bạn có thể nghe lại bản ghi âm của mình.' : 'Bạn sẽ tự nộp file ZIP qua Canvas sau khi hoàn thành.'}</p>
  <button class="btn btn-navy btn-full" onclick="grantMic()">Cho phép Microphone & Bắt đầu Phần 1</button>
  <p style="font-size:12px;color:#AAA;margin-top:10px">Trình duyệt sẽ hiện thông báo — bấm “Allow”</p>
  <button class="btn btn-ghost btn-full" style="margin-top:10px;font-size:13px" onclick="skipMic()">Bỏ qua microphone (chỉ làm Phần 1 & 3)</button>
</div></div>`;
}

// ─── PART 1 ──────────────────────────────────────────────────────────────────
function rPart1() {
  const letters = [''].concat(A_ITEMS.map((_, i) => String.fromCharCode(97 + i)));
  const aRows = A_ITEMS.map((it, i) => `<tr><td style="font-weight:600">${i + 1}. ${it[0]}</td><td>${it[1]}</td>
    <td><select id="a${i}" aria-label="Đáp án ${i + 1}" onchange="S.p1a[${i}]=this.value">${letters.map(o => `<option value="${o}"${S.p1a[i] === o ? ' selected' : ''}>${o || '—'}</option>`).join('')}</select></td></tr>`).join('');
  const bItems = B_ITEMS.map((it, i) => `<div class="tf-item">
    <div class="tf-stmt">${i + 1}. ${it[0]}</div>
    <div class="tf-controls">
      <label class="tf-radio"><input type="radio" name="tf${i}" value="Đ"${S.p1b_tf[i] === 'Đ' ? ' checked' : ''}> Đúng</label>
      <label class="tf-radio"><input type="radio" name="tf${i}" value="S"${S.p1b_tf[i] === 'S' ? ' checked' : ''}> Sai</label>
      <input class="tf-correction" id="cor${i}" type="text" placeholder="Sai → sửa lại · Đúng → chi tiết trong thư" value="${esc(S.p1b_cor[i])}">
    </div></div>`).join('');
  const cItems = C_ITEMS.map((it, i) => `<div class="mc-item"><div class="mc-q">${i + 1}. ${it[0]}</div>
    <select class="mc-select" id="c${i}" aria-label="Câu ${i + 1}" onchange="S.p1c[${i}]=this.value"><option value="">— chọn —</option>${it[1].map(o => `<option${S.p1c[i] === o ? ' selected' : ''}>${o}</option>`).join('')}</select></div>`).join('');
  const qa = (items, arr, pre) => items.map((it, i) => `<div class="comp-q"><p>${i + 1}. ${it[0]}</p>
    <textarea id="${pre}${i}" placeholder="Trả lời bằng tiếng Việt…" oninput="S.p1${pre}[${i}]=this.value">${esc(arr[i])}</textarea></div>`).join('');
  const pts = n => `&nbsp;<span style="font-size:12px;font-weight:400;color:var(--gray)">(${n} điểm)</span>`;
  return `<div class="screen top"><div class="wrap">
  ${bar('Phần 1: Hiểu', 'part1')}
  <div class="part-banner"><h2>Phần 1 — Hiểu / Interpretive</h2><div class="pts">40 điểm · ${X.limits.part1} phút · ${X.part1Short}</div></div>
  <div class="passage-box no-copy" oncontextmenu="return false">
    <div class="passage-label">📨 Văn bản 1 · ${LETTER.label}</div>
    <div class="passage-date">${LETTER.date}</div>
    <div class="passage-para"><strong>${LETTER.greet}</strong></div>
    ${LETTER.paras.map(p => `<div class="passage-para">${p}</div>`).join('')}
    <div class="passage-sign">${LETTER.close}<br><strong>${LETTER.sign}</strong></div>
  </div>
  <div class="act-section">
    <div class="act-title">Hoạt động A — Từ trong ngữ cảnh${pts(A_ITEMS.length)}</div>
    <div class="act-instr">Ghép mỗi từ trong thư với nghĩa đúng. Chọn chữ cái.</div>
    <table class="vocab-table"><thead><tr><th>Từ trong thư</th><th>Nghĩa</th><th>Đáp án</th></tr></thead><tbody>${aRows}</tbody></table>
  </div>
  <div class="act-section">
    <div class="act-title">Hoạt động B — Đúng hay Sai${pts(2 * B_ITEMS.length)}</div>
    <div class="act-instr">Chọn Đúng hoặc Sai. Nếu Sai, sửa lại. Nếu Đúng, ghi chi tiết trong thư cho thấy điều đó. Viết bằng tiếng Việt.</div>
    ${bItems}
  </div>
  <div class="no-copy" oncontextmenu="return false">${X.textB.html}</div>
  <div class="act-section">
    <div class="act-title">Hoạt động C — ${X.C.title}${pts(C_ITEMS.length)}</div>
    <div class="act-instr">${X.C.instr}</div>
    ${cItems}
  </div>
  <div class="passage-label" style="margin:4px 0 8px">📱 Văn bản 3 · ${X.voicemail.label}</div>
  <div class="vm-box" id="vm-box">${vmHTML()}</div>
  <div class="act-section">
    <div class="act-title">Hoạt động D — Nghe tin nhắn${pts(2 * D_ITEMS.length)}</div>
    <div class="act-instr">Nghe tin nhắn (tối đa 2 lần), rồi trả lời ngắn bằng tiếng Việt.</div>
    ${qa(D_ITEMS, S.p1d, 'd')}
  </div>
  <div class="act-section">
    <div class="act-title">Hoạt động E — Suy luận${pts(4 * E_ITEMS.length)}</div>
    <div class="act-instr">Trả lời bằng tiếng Việt, bằng lời của bạn (không chép nguyên câu trong thư).</div>
    ${qa(E_ITEMS, S.p1e, 'e')}
  </div>
  <div style="padding:16px 0 32px;display:flex;justify-content:flex-end">
    <button class="btn btn-navy" onclick="submitPart1()">Hoàn thành Phần 1 → Sang Phần 2 (Nói) 🎙️</button>
  </div>
</div></div>`;
}

// ─── PART 2 ──────────────────────────────────────────────────────────────────
function rPart2Intro() {
  return `<div class="screen top"><div class="wrap">
  ${bar('Phần 2: ' + X.P2.title)}
  <div class="part-banner"><h2>Phần 2 — Giao tiếp / Interpersonal Speaking</h2><div class="pts">30 điểm · ~15 phút · ${RP.length} lượt · 🎙️ Ghi âm</div></div>
  <div class="act-section" style="border-left:4px solid var(--blue)">
    <div class="act-title" style="margin-bottom:8px">📍 Tình huống / Scenario</div>
    <p style="font-size:14px;line-height:1.75;margin-bottom:8px">${X.P2.scenarioVi}</p>
    <p style="font-size:13px;color:var(--gray);font-style:italic;line-height:1.6">${X.P2.scenarioEn}</p>
  </div>
  <div class="act-section">
    <div class="act-title" style="margin-bottom:10px">📋 Hướng dẫn / Instructions</div>
    <ul class="instr-list" style="margin:0">
      <li><span class="instr-icon">🔊</span><span>Máy sẽ <strong>đọc lời của ${P.lower}</strong>. Lời của ${P.addr} cũng hiện trên màn hình.</span></li>
      <li><span class="instr-icon">⏳</span><span>Sau lời của ${P.addr}: <strong>đếm ngược 3 giây</strong>, rồi máy <strong>tự ghi âm</strong>.</span></li>
      <li><span class="instr-icon">✅</span><span>Bấm <strong>“Đã nói xong”</strong> khi trả lời xong, hoặc đợi hết giờ.</span></li>
      <li><span class="instr-icon">🚫</span><span><strong>Không nghe lại, không ghi âm lại.</strong> Nếu chưa hiểu, hãy hỏi lại ${P.addr} một cách tự nhiên trong câu trả lời — đó cũng là giao tiếp!</span></li>
    </ul>
  </div>
  <div class="two-col" style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px">
    <div style="background:var(--light);border:2px solid var(--blue);border-radius:12px;padding:20px">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;color:var(--blue);margin-bottom:4px">Vai của bạn</div>
      <div style="font-size:16px;font-weight:800;color:var(--navy);margin-bottom:12px">${X.P2.roleTitle}</div>
      <ul style="list-style:none;font-size:13px;line-height:1.75">${X.P2.role.map(r => `<li>✔ ${r}</li>`).join('')}</ul>
    </div>
    <div style="background:#F9FAFB;border:2px solid var(--mid);border-radius:12px;padding:20px">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;color:var(--gray);margin-bottom:4px">${P.name} sẽ hỏi về</div>
      <ul style="list-style:none;font-size:13px;line-height:1.75;color:var(--dark)">${X.P2.asks.map(r => `<li>${r}</li>`).join('')}</ul>
    </div>
  </div>
  <div style="padding:16px 0 32px;display:flex;justify-content:flex-end">
    <button class="btn btn-navy" style="font-size:15px;padding:14px 32px" onclick="startPart2()">🎙️ Tôi đã sẵn sàng — Bắt đầu Phần 2</button>
  </div>
</div></div>`;
}
function rPart2() {
  const q = RP[S.ri];
  const pct = Math.round(S.ri / RP.length * 100);
  const isRec = S.rState === 'recording', isTTS = S.rState === 'tts', isCd = S.rState === 'countdown', isAdv = S.rState === 'advancing';
  const tr = S.curTr || S.finalTr;
  const title = 'Phần 2: ' + X.P2.title;
  if (isAdv) return `<div class="screen top"><div class="wrap">${bar(title)}<div class="adv-msg"><strong>✓</strong>Đang chuyển sang lượt tiếp theo…</div></div></div>`;
  const dots = RP.map((_, i) => `<div class="dot${S.ri > i ? ' done' : S.ri === i ? ' active' : ''}"></div>`).join('');
  const wbars = [18, 28, 22, 38, 26, 34, 20, 36, 24, 32, 18, 28].map((h, i) => `<div class="wb" style="height:${h}px;animation-delay:${(i * .065).toFixed(2)}s"></div>`).join('');
  const tpct = Math.max(0, S.timeLeft / S.totalTime * 100) || 100, tclr = tpct > 50 ? '#27AE60' : tpct > 25 ? '#F39C12' : '#E74C3C';
  return `<div class="screen top"><div class="wrap">
  ${bar(title)}
  <div class="prog-header">
    <div class="prog-top"><span class="stage-name">${X.P2.title}</span><span class="q-num">Lượt ${S.ri + 1} / ${RP.length}</span></div>
    <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
    <div class="dots">${dots}</div>
  </div>
  <div class="rp-card">
    <span class="rp-badge">${q.seller ? 'Đóng vai · ' + X.P2.sellerRole : 'Gọi video · ' + P.name}</span>
    <div class="char-label">${q.seller ? '🧑‍🍳 ' + P.name + ' (giả làm ' + X.P2.sellerRole.toLowerCase() + ')' : P.icon + ' ' + P.name}</div>
    <div class="q-vi">${q.vi}</div>
    <div class="q-en">${q.en}</div>
    ${q.role ? `<div class="role-card">${q.role}</div>` : ''}
    <div class="q-hint"><span>💡 Gợi ý:</span> ${q.hint}</div>
    ${isTTS ? `<div class="tts-indicator"><span class="tts-dot"></span>${P.name} đang nói…</div>
    <button id="tap-play-btn" class="btn btn-ghost" style="display:none;margin-top:10px;font-size:13px">▶ Bấm để phát / Tap to play</button>` : ''}
  </div>
  ${isRec ? `<div class="timer-section"><div class="timer-row"><span class="timer-label">⏱ Thời gian còn lại</span><span class="timer-num" id="timer-num" style="color:${tclr}">${Math.ceil(S.timeLeft / 1000)}s</span></div>
    <div class="timer-track"><div class="timer-fill" id="timer-fill" style="width:${tpct}%;background:${tclr}"></div></div></div>` : ''}
  <div class="rec-panel">
    <div class="rec-center">
      ${isTTS ? `<div class="mic-btn mic-wait">🔊</div><p class="rec-status">Đang nghe ${P.lower}…</p>` : ''}
      ${isCd ? `<div class="countdown-num" id="cdnum">${S.cdown}</div><p class="rec-status">Chuẩn bị trả lời…</p>` : ''}
      ${isRec ? `<div class="mic-btn mic-rec">🎙️</div><p class="rec-status"><strong>Đang ghi âm…</strong> Hãy nói bằng tiếng Việt</p>` : ''}
    </div>
    <div class="wave${isRec ? ' on' : ''}">${wbars}</div>
    ${isRec ? `<div class="tr-label"><span class="live-dot"></span>&nbsp;Live Transcript</div>
    <div class="tr-box${!tr ? ' tr-empty' : ''}" id="trbox">${tr ? esc(tr) : 'Đang nghe… / Listening…'}</div>
    <div class="act-row"><button class="btn btn-green" onclick="doneSpeaking()">Đã nói xong ✓</button></div>` : ''}
  </div>
</div></div>`;
}

// ─── PART 3 ──────────────────────────────────────────────────────────────────
function rPart3() {
  const wc = wordCount(S.writing);
  return `<div class="screen top"><div class="wrap">
  ${bar('Phần 3: Viết thư', 'part3')}
  <div class="part-banner"><h2>Phần 3 — Trình bày / Presentational Writing</h2><div class="pts">30 điểm · ${X.limits.part3} phút · ≥ ${W_MIN} từ</div></div>
  <div class="integrity-box" style="margin-top:0">🚫 Không dán (paste) văn bản. Không dùng AI, Google Translate, hoặc công cụ dịch thuật. Hoạt động bất thường được ghi lại${X.practice ? '' : ' và gửi kèm bài nộp'}.</div>
  <div class="act-section no-copy" oncontextmenu="return false">
    <div class="act-title" style="margin-bottom:8px">Tình huống / Scenario</div>
    <p style="font-size:14px;line-height:1.7;margin-bottom:8px">${X.P3.scenarioVi}</p>
    <p style="font-size:13px;color:var(--gray);font-style:italic">${X.P3.scenarioEn}</p>
  </div>
  <div class="act-section no-copy" oncontextmenu="return false">
    <div class="act-title" style="margin-bottom:10px">Thư của bạn cần có / Your letter must include</div>
    <ul style="list-style:none;font-size:14px;line-height:1.7">
      ${W_REQ.map((r, i) => `<li style="padding:5px 0;${i < W_REQ.length - 1 ? 'border-bottom:1px solid var(--mid)' : ''}">${'①②③④⑤⑥⑦⑧'[i]} ${r}</li>`).join('')}
    </ul>
    <div style="background:var(--yellow);border:1px solid #FBBF24;border-radius:8px;padding:12px 16px;margin-top:12px;font-size:13px;color:#92400E;line-height:1.7">
      <strong>Yêu cầu ngôn ngữ:</strong> ≥ ${W_MIN} từ · xưng hô <em>${P.pair}</em> từ đầu đến cuối · ít nhất <strong>3</strong> cấu trúc của khóa học (vd: <em>không những … mà còn</em>, <em>khiến cho</em>, <em>nếu … thì … sẽ</em>, <em>miễn là</em>, <em>Về / Còn … thì …</em>) · từ nối giữa các đoạn
    </div>
  </div>
  <div class="act-section">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <div class="act-title">Thư của bạn / Your letter</div>
      <div class="word-count${wc >= W_MIN ? ' ok' : ''}" id="wc-display">${wc} từ${wc >= W_MIN ? ' ✓' : ' / cần ≥ ' + W_MIN}</div>
    </div>
    <textarea class="writing-box" id="writing" aria-label="Thư của bạn" placeholder="${X.P3.placeholder}" oninput="onWritingInput(event)">${esc(S.writing)}</textarea>
  </div>
  <div style="padding:16px 0 32px;display:flex;justify-content:flex-end">
    <button class="btn btn-navy" onclick="submitPart3()">Hoàn thành & ${X.practice ? 'Xem kết quả' : 'Nộp bài'} →</button>
  </div>
</div></div>`;
}

// ─── RESULTS (+ practice feedback) ───────────────────────────────────────────
function speakModel(i) { playClip(AUD('model-' + (i + 1) + '.mp3'), RP[i].model, () => {}); }
function rFeedback() {
  const p1 = scoreP1(), nAuto = A_ITEMS.length + B_ITEMS.length + C_ITEMS.length, wc = wordCount(S.writing);
  const mark = ok => ok ? '<span class="fb-ok">✓</span>' : '<span class="fb-no">✗</span>';
  const aFb = A_ITEMS.map((it, i) => `<div class="fb-item">${mark(S.p1a[i] === A_KEY[i])} ${i + 1}. <strong>${it[0]}</strong> — bạn chọn: ${esc(S.p1a[i]) || '—'} · đáp án: <strong>${A_KEY[i]}</strong> (${A_ITEMS.find(x => x[1].startsWith(A_KEY[i] + '.'))[1].slice(3)})</div>`).join('');
  const bFb = B_ITEMS.map((it, i) => `<div class="fb-item">${mark(S.p1b_tf[i] === it[1])} ${i + 1}. ${it[0]} — bạn chọn: ${S.p1b_tf[i] || '—'} · đáp án: <strong>${it[1] === 'Đ' ? 'Đúng' : 'Sai'}</strong>
      ${S.p1b_cor[i] ? `<div class="fb-mine">Bạn viết: ${esc(S.p1b_cor[i])}</div>` : ''}<div class="fb-key">Trong thư: ${it[2]}</div></div>`).join('');
  const cFb = C_ITEMS.map((it, i) => `<div class="fb-item">${mark(S.p1c[i] === it[2])} ${i + 1}. ${it[0]}<div class="fb-mine">Bạn chọn: ${esc(S.p1c[i]) || '—'}</div>${S.p1c[i] === it[2] ? '' : `<div class="fb-key">Đáp án: ${it[2]}${it[3] ? ' — ' + it[3] : ''}</div>`}</div>`).join('');
  const open = (items, ans) => items.map((it, i) => `<div class="fb-item">${i + 1}. ${it[0]}<div class="fb-mine">Bạn viết: ${esc(ans[i]) || '—'}</div><div class="fb-key">Câu trả lời mẫu: ${it[1]}</div></div>`).join('');
  const turns = RP.map((q, i) => `<div class="fb-item">
      <div class="fb-target">Lượt ${i + 1} · ${q.mod} · 🎯 ${q.target}</div>
      <div style="font-style:italic;color:var(--gray)">${esc(q.vi.replace(/\n+/g, ' '))}</div>
      <div class="fb-mine">Bạn nói: ${S.responses[i] ? esc(S.responses[i]) : '<em>[không có transcript]</em>'}</div>
      ${S.audioURLs[i] ? `<audio controls class="log-audio" src="${S.audioURLs[i]}" style="margin-top:6px"></audio>` : ''}
      <div class="fb-key">Câu trả lời mẫu: ${q.model} <button class="btn btn-ghost" style="padding:3px 10px;font-size:12px;margin-left:6px" onclick="speakModel(${i})">🔊 Nghe</button></div>
    </div>`).join('');
  const checks = W_REQ.map((r, i) => `<label class="pledge-row" style="margin:6px 0"><input type="checkbox"${S.selfCheck[i] ? ' checked' : ''} onchange="S.selfCheck[${i}]=this.checked"><span>${r}</span></label>`).join('');
  const bandTable = (rows, withMax) => `<table class="band-table"><thead><tr><th>Tiêu chí</th><th>Mức · bands</th></tr></thead><tbody>${rows.map(b => `<tr><td><strong>${b[0]}</strong>${withMax ? ` <span style="color:var(--gray)">/${b[2]}</span>` : ' <span style="color:var(--gray)">/6</span>'}</td><td>${bandList(withMax ? b[3] : b[2])}</td></tr>`).join('')}</tbody></table>`;
  return `
  <div class="section"><h3>📖 Phần 1 — Đáp án</h3>
    <p style="font-size:14px;margin-bottom:10px">Phần chấm tự động (A, B Đúng/Sai, C): <span class="score-big">${p1.auto}</span> / ${nAuto}. Phần D, E và câu sửa ở B do giảng viên chấm — so sánh với câu trả lời mẫu.</p>
    <h3 style="font-size:13px;margin:12px 0 4px">A · Từ trong ngữ cảnh</h3>${aFb}
    <h3 style="font-size:13px;margin:16px 0 4px">B · Đúng hay Sai</h3>${bFb}
    <h3 style="font-size:13px;margin:16px 0 4px">C · ${X.C.title}</h3>${cFb}
    <h3 style="font-size:13px;margin:16px 0 4px">D · Tin nhắn thoại</h3>${open(D_ITEMS, S.p1d)}
    <div class="fb-key" style="margin:8px 0 0"><strong>Lời tin nhắn:</strong> ${X.voicemail.text}</div>
    <h3 style="font-size:13px;margin:16px 0 4px">E · Suy luận</h3>${open(E_ITEMS, S.p1e)}
  </div>
  <div class="section"><h3>🎙️ Phần 2 — Bạn nói và câu trả lời mẫu</h3>
    <p style="font-size:13px;color:var(--gray);margin-bottom:6px">Câu trả lời mẫu chỉ là một cách nói — câu của bạn có thể khác. Hãy so sánh: bạn đã làm đúng nhiệm vụ 🎯 chưa? Có thêm chi tiết, hỏi lại, và xưng hô đúng chưa?</p>
    ${turns}
    <h3 style="font-size:13px;margin:16px 0 4px">Thang điểm nói (30 điểm)</h3>${bandTable(P2B, false)}
  </div>
  <div class="section"><h3>✍️ Phần 3 — Tự kiểm tra lá thư</h3>
    <p style="font-size:14px;margin-bottom:8px">Thư của bạn: <strong>${wc} từ</strong> ${wc >= W_MIN ? '✓' : '(cần ≥ ' + W_MIN + ')'}. Đánh dấu những gì thư của bạn đã có:</p>
    ${checks}
    <div class="fb-mine" style="max-height:260px;overflow:auto">${S.writing ? esc(S.writing) : '<em>[chưa viết]</em>'}</div>
    <h3 style="font-size:13px;margin:16px 0 4px">Thư mẫu</h3>
    <div class="fb-key" style="white-space:pre-wrap;color:var(--dark);background:#F3FAF5">${X.modelLetter}</div>
    <h3 style="font-size:13px;margin:16px 0 4px">Thang điểm viết (30 điểm)</h3>${bandTable(P3B, true)}
  </div>`;
}
function rResults() {
  const now = new Date().toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' });
  const wc = wordCount(S.writing), sc = calcScores(S.responses);
  const turnLog = RP.map((q, i) => `<div class="log-item">
      <div class="log-q">Lượt ${i + 1} — ${esc(q.vi.split('\n')[0].slice(0, 70))}…</div>
      ${S.responses[i] ? `<div class="log-tr">${esc(S.responses[i])}</div>` : `<div style="font-size:13px;color:#CCC;font-style:italic">[Không có transcript]</div>`}
      ${S.audioURLs[i] ? `<audio controls class="log-audio" src="${S.audioURLs[i]}"></audio>` : `<div style="font-size:12px;color:#CCC;font-style:italic">[Không có audio]</div>`}
    </div>`).join('');
  return `<div class="screen top"><div class="wrap">
  <div class="res-masthead" style="padding:36px 28px">
    <div style="font-size:56px;line-height:1;margin-bottom:14px">✓</div>
    <div style="font-size:13px;color:#A8C0D6">${esc(S.name) || 'Sinh viên'}${S.section ? ' · Section ' + esc(S.section) : ''}</div>
    <div style="font-size:17px;font-weight:700;margin-top:6px">VIET 203 — ${X.title} · ${X.scenario}</div>
    <p style="font-size:13px;color:#A8C0D6;margin-top:8px">${now}</p>
  </div>
  <div class="section">
    <h3>📊 Tóm tắt bài thi</h3>
    <div class="two-col" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;font-size:14px">
      <div style="background:var(--light);border-radius:10px;padding:14px;text-align:center"><div style="font-size:11px;color:var(--gray);font-weight:700;text-transform:uppercase;margin-bottom:4px">Phần 1</div><div style="font-size:20px;font-weight:800;color:var(--navy)">Hiểu</div><div style="font-size:12px;color:var(--gray)">40 điểm</div></div>
      <div style="background:var(--light);border-radius:10px;padding:14px;text-align:center"><div style="font-size:11px;color:var(--gray);font-weight:700;text-transform:uppercase;margin-bottom:4px">Phần 2</div><div style="font-size:20px;font-weight:800;color:var(--navy)">${sc.turnsAnswered}/${RP.length} lượt</div><div style="font-size:12px;color:var(--gray)">30 điểm · ${sc.avgW} từ TB/lượt</div></div>
      <div style="background:${wc >= W_MIN ? '#E8F8EF' : 'var(--light)'};border-radius:10px;padding:14px;text-align:center"><div style="font-size:11px;color:var(--gray);font-weight:700;text-transform:uppercase;margin-bottom:4px">Phần 3</div><div style="font-size:20px;font-weight:800;color:var(--navy)">${wc} từ</div><div style="font-size:12px;color:${wc >= W_MIN ? 'var(--green)' : 'var(--gray)'}">${wc >= W_MIN ? '✓ Đủ yêu cầu' : 'Cần ≥ ' + W_MIN + ' từ'}</div></div>
    </div>
  </div>
  ${X.practice ? rFeedback() + `
  <div class="section" style="text-align:center;padding:28px">
    <p style="font-size:14px;line-height:1.7;margin-bottom:18px">Muốn giảng viên xem bài thi thử? Tải file ZIP và gửi qua Canvas (không bắt buộc).</p>
    <button class="btn btn-blue btn-full" id="dl-btn" onclick="downloadSubmission()">📥 Tải file bài làm (.zip)</button>
    <p class="download-status" id="dl-status" style="margin-top:12px"></p>
    <button class="btn btn-ghost btn-full" style="margin-top:10px" onclick="if(confirm('Làm lại từ đầu? Bài làm này sẽ mất nếu bạn chưa tải file ZIP.'))location.reload()">↺ Làm lại bài thi thử</button>
  </div>` : `
  <div class="section" style="text-align:center;padding:32px 28px">
    <p style="font-size:15px;line-height:1.75;margin-bottom:24px">Bài làm của bạn đã được lưu.<br>Tải file ZIP bên dưới và <strong>nộp qua Canvas</strong> để nhận điểm và nhận xét của thầy/cô.</p>
    <button class="btn btn-blue btn-full" id="dl-btn" onclick="downloadSubmission()">📥 Tải file nộp bài (.zip)</button>
    <p class="download-status" id="dl-status" style="margin-top:12px"></p>
    <button class="btn btn-ghost btn-full" style="margin-top:10px" onclick="const el=document.getElementById('resp-log');const o=el.style.display!=='none';el.style.display=o?'none':'block';this.textContent=o?'📋 Xem lại câu trả lời Phần 2':'▲ Ẩn câu trả lời';">📋 Xem lại câu trả lời Phần 2</button>
  </div>
  <div id="resp-log" style="display:none"><div class="section"><h3>Phần 2 — Câu trả lời của bạn</h3>${turnLog}</div></div>`}
  <div style="padding:8px 0 32px;text-align:center;font-size:12px;color:var(--gray)">VIET 203 — UNC Chapel Hill · ${X.title} · Bài 1–3 và Bài 4 T3</div>
</div></div>`;
}

// ─── ACTIONS ─────────────────────────────────────────────────────────────────
function goInstructions() {
  const n = document.getElementById('inp-name'), s = document.getElementById('inp-sec');
  if (n) S.name = n.value.trim();
  if (s) S.section = s.value.trim();
  if (!S.name) { alert('Vui lòng nhập họ và tên trước khi tiếp tục.'); return; }
  S.screen = 'instructions'; render();
}
function goPermission() {
  const p = document.getElementById('inp-pledge');
  if (!p || !p.checked) { alert('Vui lòng đọc và đồng ý với cam kết liêm chính học thuật trước khi tiếp tục.'); return; }
  S.pledged = true; S.screen = 'permission'; render();
}
function enterPart1() { S.screen = 'part1'; render(); startSectionTimer('part1', part1TimeUp); }
function part1TimeUp() {
  collectPart1(); flagIntegrity('section_timeout', 'part1');
  stopClip(); S.vmPlaying = false;
  alert('Hết giờ Phần 1! Bài làm của bạn đã được lưu và bạn sẽ chuyển sang phần tiếp theo.');
  if (S.stream) { S.screen = 'part2intro'; render(); } else enterPart3();
}
function enterPart3() {
  stopSectionTimer('part1');
  _prevWLen = (S.writing || '').length;
  S.screen = 'part3'; render();
  startSectionTimer('part3', part3TimeUp);
}
function part3TimeUp() { collectWriting(); flagIntegrity('section_timeout', 'part3'); alert('Hết giờ Phần 3! Bài viết của bạn đã được lưu.'); finishPart3(); }
async function grantMic() {
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume().catch(() => {}); } catch (e) {}
  if (await askMic()) enterPart1();
  else alert('Không thể truy cập microphone.\n\nVui lòng bấm vào biểu tượng microphone trên thanh địa chỉ, cho phép truy cập, rồi tải lại trang.');
}
function skipMic() { enterPart1(); }
function submitPart1() {
  collectPart1();
  stopClip(); S.vmPlaying = false;   // leaving Part 1: the voicemail must not keep playing
  if (!S.stream) {
    if (confirm('Bạn chưa cấp quyền microphone. Bạn có muốn bỏ qua Phần 2 và chuyển thẳng sang Phần 3 không?')) enterPart3();
    else grantMicForP2();
    return;
  }
  stopSectionTimer('part1'); S.screen = 'part2intro'; render();
}
async function grantMicForP2() {
  if (await askMic()) { stopSectionTimer('part1'); S.screen = 'part2intro'; render(); }
  else enterPart3();
}
function startPart2() { S.screen = 'part2'; render(); setTimeout(beginTurn, 300); }
let _prevWLen = 0;
function onWritingInput(e) {
  watchLargeInsert(e, _prevWLen); _prevWLen = e.target.value.length;
  S.writing = e.target.value;
  const el = document.getElementById('wc-display'), wc = wordCount(S.writing);
  if (el) { el.textContent = wc + ' từ' + (wc >= W_MIN ? ' ✓' : ' / cần ≥ ' + W_MIN); el.className = 'word-count' + (wc >= W_MIN ? ' ok' : ''); }
}
function submitPart3() {
  collectWriting();
  if (wordCount(S.writing) < W_MIN && !confirm(`Thư của bạn mới có ${wordCount(S.writing)} từ (cần ≥ ${W_MIN}). Bạn vẫn muốn ${X.practice ? 'kết thúc' : 'nộp bài'}?`)) return;
  finishPart3();
}
function finishPart3() { stopSectionTimer('part3'); S.screen = 'results'; render(); }

// handlers used from inline onclick / oninput in the markup
Object.assign(window, { render, goInstructions, goPermission, grantMic, skipMic, submitPart1, playVoicemail, startPart2, doneSpeaking,
  onWritingInput, submitPart3, downloadSubmission, speakModel, enterPart1, enterPart3, collectPart1, scoreP1, calcScores, buildInstructorHTML, wordCount });

// ─── INIT ────────────────────────────────────────────────────────────────────
function rLocked(rec) {
  return `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F0F4FA;font-family:system-ui,sans-serif;">
  <div style="max-width:480px;text-align:center;padding:48px 32px;background:#fff;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,.10);">
    <div style="font-size:3rem;margin-bottom:16px">🔒</div>
    <h2 style="margin:0 0 12px;font-size:1.4rem;color:#1A3A5C">Bài thi đã nộp</h2>
    <p style="color:#555;margin:0 0 20px;line-height:1.6">Bài thi này đã hoàn thành và file nộp bài đã được tải xuống.<br>Bài thi chỉ được làm một lần. Vui lòng nộp file ZIP của bạn qua Canvas.</p>
    <div style="background:#E8F0FA;border-radius:8px;padding:16px;font-size:.9rem;color:#333">
      <strong>Sinh viên:</strong> ${esc(rec.name)}<br>${rec.section ? `<strong>Lớp:</strong> ${esc(rec.section)}<br>` : ''}<strong>Đã nộp:</strong> ${esc(rec.dateStr)}
    </div>
    <p style="margin-top:20px;font-size:.8rem;color:#999">Nếu bạn nghĩ đây là nhầm lẫn, vui lòng liên hệ giảng viên.</p>
  </div>
</div>`;
}
if (NOLOCK) { const b = document.createElement('div'); b.className = 'preview-badge'; b.textContent = X.practice ? 'THI THỬ · làm lại được' : 'PREVIEW · không khóa bài'; if (X.practice) b.style.background = '#2563A8'; document.body.appendChild(b); }
const raw = !NOLOCK && localStorage.getItem(X.key);
if (raw) {
  try { document.getElementById('app').innerHTML = rLocked(JSON.parse(raw)); }
  catch (e) { document.getElementById('app').innerHTML = rLocked({ name: 'Unknown', section: '', dateStr: 'Previously' }); }
} else render();
})();
