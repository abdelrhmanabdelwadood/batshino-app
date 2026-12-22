/* Batshino Fitness — التطبيق (شاشات + تفاعل). البيانات كلها من Store. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const EXB = {};
window.EXERCISES.forEach((e) => { EXB[e.id] = e; });
const ex = (id) => EXB[id] || { id, ar: id, en: id, m: '—', sec: '—', eq: '—', cue: '' };
const PROG = window.PROGRAM;
const sessionById = (id) => PROG.sessions.find((s) => s.id === id) || PROG.sessions[0];

const fmt = (n) => {
  const v = Math.round(Number(n) * 10) / 10;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
};
const kg = (n) => fmt(n) + ' كجم';
const num = (n) => Number(n || 0).toLocaleString('en-US');
const dstr = (iso) => new Date(iso).toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' });
const tstr = (sec) => { const m = Math.floor(sec / 60), s = sec % 60; return m + ':' + String(s).padStart(2, '0'); };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (n) => ({
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
  dumbbell: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
  book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3z"/><path d="M5 4v16"/><path d="M9 8h5"/>',
  chart: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 3V3a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 9h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 2z"/>',
  back: '<path d="M9 6l6 6-6 6"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M4 12l6 6L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5l3 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  trash: '<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/>',
  out: '<path d="M15 12H4M8 8l-4 4 4 4"/><path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/>',
  flame: '<path d="M12 3c3 4 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 1-6 1-8z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5H5v2a3 3 0 0 0 3 3M16 5h3v2a3 3 0 0 1-3 3M12 13v4M9 21h6"/>'
}[n] || '');

const S = {
  data: null, screen: 'home', ptab: 'history',
  session: null, restLeft: 0, restTotal: 90, restInt: null,
  auth: { email: '', stage: 'email', devCode: '', timer: 0, busy: false },
  modal: null, toastTimer: null, clockInt: null
};

/* ---------------- toast ---------------- */
function toast(msg, kind) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(S.toastTimer);
  S.toastTimer = setTimeout(() => { t.className = 'toast'; }, 2600);
}

/* ---------------- router ---------------- */
function go(screen) {
  S.screen = screen;
  const authed = !!Store.currentUser();
  if (!authed && screen !== 'auth') screen = 'auth';
  $$('.screen').forEach((el) => el.classList.toggle('is-active', el.dataset.screen === screen));
  $$('.tab').forEach((el) => el.classList.toggle('is-on', el.dataset.tab === screen));
  $('#tabbar').style.display = (authed && screen !== 'auth') ? '' : 'none';
  render(screen);
  window.scrollTo(0, 0);
}
function render(screen) {
  if (screen === 'auth') return renderAuth();
  if (screen === 'home') return renderHome();
  if (screen === 'log') return renderLog();
  if (screen === 'library') return renderLibrary();
  if (screen === 'progress') return renderProgress();
  if (screen === 'programs') return renderPrograms();
  if (screen === 'coach') return renderCoach();
  if (screen === 'clients') return renderClients();
  if (screen === 'settings') return renderSettings();
}

/* ---------------- auth ---------------- */
function renderAuth() {
  const a = S.auth;
  const box = $('#authBody');
  if (a.stage === 'email') {
    box.innerHTML = `
      <h1 class="auth-title">ادخل على <span class="accent">حسابك</span></h1>
      <p class="auth-sub">اكتب إيميلك وهنبعتلك كود 6 أرقام. أول مرة تدخل بيعمل حساب جديد لوحده.</p>
      <label class="field"><span>الإيميل</span>
        <input id="authEmail" type="email" inputmode="email" dir="ltr" placeholder="name@gmail.com" value="${esc(a.email)}" autocomplete="email">
      </label>
      <button class="btn btn-primary btn-block" id="authSend" ${a.busy ? 'disabled' : ''}>${a.busy ? 'بيتبعت…' : 'ابعت الكود'}</button>
      <p class="auth-err" id="authErr"></p>
      <p class="auth-note">الكود بيوصل على جيميلك، وبيتحقق منه قبل أي دخول.</p>`;
  } else {
    box.innerHTML = `
      <h1 class="auth-title">الكود وصل على <span class="accent">الجيميل</span></h1>
      <p class="auth-sub">بعتنا كود 6 أرقام على <b dir="ltr">${esc(a.email)}</b></p>
      <div class="code-row" id="codeRow">
        ${[0, 1, 2, 3, 4, 5].map((i) => `<input class="code-box" inputmode="numeric" maxlength="1" data-i="${i}" aria-label="رقم ${i + 1}">`).join('')}
      </div>
      <button class="btn btn-primary btn-block" id="authVerify">دخول</button>
      <p class="auth-err" id="authErr"></p>
      <div class="auth-links">
        <button class="link" id="authResend" ${a.timer > 0 ? 'disabled' : ''}>${a.timer > 0 ? 'ابعت تاني بعد ' + a.timer + 'ث' : 'ابعت الكود تاني'}</button>
        <button class="link" id="authChange">غيّر الإيميل</button>
      </div>
      ${a.devCode ? `<div class="dev-box"><b>وضع محلي (من غير سيرفر ميل):</b> الكود هو <span dir="ltr">${a.devCode}</span><br>${Store.CONFIG._fallbackReason ? 'السيرفر مردّش: ' + esc(Store.CONFIG._fallbackReason) + '<br>' : ''}أول ما إرسال الإيميل يشتغل من Supabase، الكود هيتبعت على جيميلك ومش هيظهر هنا.</div>` : ''}`;
    setTimeout(() => { const f = $('.code-box'); if (f) f.focus(); }, 40);
    startCodeTimer();
  }
}
function startCodeTimer() {
  clearInterval(S.authTimerInt);
  S.authTimerInt = setInterval(() => {
    if (S.auth.timer > 0) { S.auth.timer -= 1; const b = $('#authResend'); if (b) { b.textContent = 'ابعت تاني بعد ' + S.auth.timer + 'ث'; b.disabled = true; } }
    else { clearInterval(S.authTimerInt); const b = $('#authResend'); if (b) { b.textContent = 'ابعت الكود تاني'; b.disabled = false; } }
  }, 1000);
}
function authErr(msg) { const e = $('#authErr'); if (e) e.textContent = msg || ''; }

async function sendCode() {
  const email = $('#authEmail').value;
  S.auth.busy = true; renderAuth();
  const r = await Store.requestCode(email);
  S.auth.busy = false;
  if (!r.ok) { renderAuth(); authErr(r.error); return; }
  S.auth.email = email.trim().toLowerCase();
  S.auth.stage = 'code'; S.auth.devCode = r.devCode || ''; S.auth.timer = 30;
  renderAuth();
}
async function verifyCode() {
  const code = $$('.code-box').map((i) => i.value).join('');
  if (code.length !== 6) return authErr('اكتب الـ 6 أرقام كلهم.');
  const r = await Store.verifyCode(S.auth.email, code);
  if (!r.ok) return authErr(r.error);
  S.auth = { email: '', stage: 'email', devCode: '', timer: 0, busy: false };
  S.coach = null; S.session = null; S.ptab = 'history'; S.modal = null;
  await loadUserData();
  const imported = await Store.importAssignments();
  if (imported) { await loadUserData(); setTimeout(() => toast('الكوتش بعتلك برنامج — تلاقيه في «برامجي»'), 700); }
  go('home');
  toast('أهلاً بيك');
}
async function loadUserData() { S.data = await Store.getData(); }

/* ---------------- helpers: calculations ---------------- */
const WORKING = (sets) => sets.filter((s) => s.t !== 'w');
function workoutVolume(w) {
  return (w.exercises || []).reduce((a, e) => a + e.sets.reduce((b, s) => b + (s.w ? s.w * s.r : 0), 0), 0);
}
function workoutSets(w) { return (w.exercises || []).reduce((a, e) => a + e.sets.length, 0); }
function lastPerformance(exId) {
  for (const w of S.data.workouts) {
    const e = (w.exercises || []).find((x) => x.id === exId);
    if (e && e.sets.length) return e;
  }
  return null;
}
function bestSet(exId) {
  let best = null;
  for (const w of S.data.workouts) {
    for (const e of w.exercises || []) {
      if (e.id !== exId) continue;
      for (const s of e.sets) {
        if (!s.w) continue;
        const e1 = s.w * (1 + s.r / 30);
        if (!best || e1 > best.e1) best = { w: s.w, r: s.r, e1, date: w.date };
      }
    }
  }
  return best;
}
function weekVolume(days) {
  const from = Date.now() - days * 86400000;
  return S.data.workouts.filter((w) => new Date(w.date).getTime() >= from).reduce((a, w) => a + workoutVolume(w), 0);
}
function activeProgram() {
  const d = S.data;
  if (!d.activeProgramId || d.activeProgramId === 'pplul') return PROG;
  return (d.programs || []).find((p) => p.id === d.activeProgramId) || PROG;
}
function nextSession() {
  const p = activeProgram();
  const rot = (S.data.rotation || 0) % p.sessions.length;
  return p.sessions[rot];
}
function sessionStats(sess) {
  const sets = sess.ex.reduce((a, e) => a + WORKING(e.sets).length, 0);
  return { ex: sess.ex.length, sets, min: Math.max(30, Math.round(sets * 3.2)) };
}
function startOfDay(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
function weekStrip() {
  const today = startOfDay(Date.now());
  const done = new Set(S.data.workouts.map((w) => startOfDay(w.date)));
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const t = today - i * 86400000;
    out.push({ t, label: new Date(t).toLocaleDateString('ar-EG', { weekday: 'narrow' }), day: new Date(t).getDate(), done: done.has(t), today: i === 0 });
  }
  return out;
}

/* ---------------- sync UI ---------------- */
function syncLabel() {
  const st = Store.syncState();
  if (!st.online) return { cls: 'off', text: 'أوفلاين — كل حاجة بتتحفظ على جهازك' };
  if (st.flushing) return { cls: 'busy', text: 'بيزامن…' };
  if (st.pending) return { cls: 'pending', text: st.pending + ' تغيير في انتظار المزامنة' };
  return { cls: 'ok', text: 'كل حاجة متزامنة' };
}
function syncBarHTML() {
  const l = syncLabel();
  return `<div class="sync-bar ${l.cls}" id="syncBar"><i></i><span>${esc(l.text)}</span></div>`;
}
function paintSync() {
  const bar = $('#syncBar');
  if (bar) {
    const l = syncLabel();
    bar.className = 'sync-bar ' + l.cls;
    bar.querySelector('span').textContent = l.text;
  }
  const st = Store.syncState();
  const stateTxt = $('#syncStateTxt'), lastTxt = $('#syncLast');
  if (stateTxt) stateTxt.textContent = st.online ? (st.pending ? st.pending + ' في الانتظار' : 'متزامن') : 'أوفلاين';
  if (lastTxt) lastTxt.textContent = st.lastSync ? new Date(st.lastSync).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'لسه محصلتش';
}

/* ---------------- home ---------------- */
function renderHome() {
  const d = S.data;
  const name = (d.settings.name || '').trim();
  const sess = nextSession();
  const st = sessionStats(sess);
  const prs = countPRs();
  const week = weekStrip();
  const recent = d.workouts.slice(0, 3);
  const draft = d.draft;

  $('#homeBody').innerHTML = `
    ${syncBarHTML()}
    <p class="greet">أهلاً${name ? ' يا ' + esc(name) : ' يا وحش'}</p>
    <h1 class="h1">${draft ? 'عندك تمرينة <span class="accent">مفتوحة</span>' : 'جاهز لتمرينة <span class="accent">النهارده</span>؟'}</h1>

    <div class="week">${week.map((x) => `
      <div class="day ${x.done ? 'done' : ''} ${x.today ? 'today' : ''}"><span>${x.label}</span><b>${x.day}</b><i></i></div>`).join('')}
    </div>

    ${draft ? `
    <div class="hero-card">
      <div class="hero-glow"></div>
      <div class="hero-top"><span class="pill">تمرينة مفتوحة</span><span class="hero-tag">${esc(sessionById(draft.sessionId).name)}</span></div>
      <h2 class="hero-title">${esc(sessionById(draft.sessionId).ar)}</h2>
      <p class="hero-meta">${doneSets(draft)} مجموعة متسجلة · بدأت ${new Date(draft.startedAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</p>
      <button class="btn btn-primary btn-block" data-go="log">كمّل التمرينة</button>
    </div>` : `
    <div class="hero-card">
      <div class="hero-glow"></div>
      <div class="hero-top"><span class="pill">الجلسة الجاهزة</span><span class="hero-tag">${esc(sess.name)}</span></div>
      <h2 class="hero-title">${esc(sess.ar)}</h2>
      <p class="hero-meta">${st.ex} تمارين · ${st.sets} مجموعات شغل · حوالي ${st.min} دقيقة</p>
      <div class="hero-facts">
        <span><b>${fmt(weekVolume(7) / 1000)} طن</b> حجم الأسبوع</span><span class="sep"></span>
        <span><b>${prs}</b> أرقام قياسية</span>
      </div>
      <button class="btn btn-primary btn-block" data-start="${sess.id}">
        <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> ابدأ التمرينة
      </button>
      <button class="btn btn-ghost btn-block mt8" data-pick="1">اختار جلسة تانية</button>
    </div>`}

    <div class="stats">
      <div class="stat"><span class="stat-k">حجم الأسبوع</span><b class="stat-v">${fmt(weekVolume(7) / 1000)}<span>طن</span></b><em>آخر 7 أيام</em></div>
      <div class="stat"><span class="stat-k">تمرينات الأسبوع</span><b class="stat-v">${S.data.workouts.filter((w) => new Date(w.date).getTime() >= Date.now() - 7 * 86400000).length}</b><em>من ${activeProgram().sessions.length} جلسات</em></div>
    </div>

    <div class="section-head"><h3>آخر التمرينات</h3><button class="link" data-go="progress">السجل كامل</button></div>
    ${recent.length ? `<ul class="last-list">${recent.map((w) => `
      <li><div class="ll-main"><b>${esc(sessionById(w.sessionId).ar)}</b><span>${dstr(w.date)} · ${workoutSets(w)} مجموعات · ${fmt(workoutVolume(w) / 1000)} طن</span></div>
      <span class="delta" dir="ltr">${Math.round(w.durationSec / 60)}د</span></li>`).join('')}</ul>`
      : `<div class="empty"><b>لسه مفيش تمرينات متسجلة</b><span>ابدأ أول تمرينة وهتلاقي سجلك وأرقامك هنا.</span></div>`}

    <div class="section-head"><h3>برنامجك</h3><button class="link" data-go="programs">التفاصيل</button></div>
    <button class="row-card" data-go="programs">
      <div class="ex-ico"><svg viewBox="0 0 24 24">${icon('dumbbell')}</svg></div>
      <div class="lib-main"><b>${esc(activeProgram().name)}</b><span>${activeProgram().sessions.length} جلسات · ${esc(activeProgram().source === 'ai' ? 'من المدرب الذكي' : PROG.level)}</span></div>
      <svg class="chev" viewBox="0 0 24 24">${icon('chev')}</svg>
    </button>

    <div class="section-head"><h3>وضع الكوتش</h3><button class="link" data-go="clients">عملائي</button></div>
    <button class="row-card" data-go="clients">
      <div class="ex-ico"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-3.5 3-6 7-6s7 2.5 7 6"/></svg></div>
      <div class="lib-main"><b>إنت الكوتش</b><span>اعمل جدول لعميل بإيميله، وتابع تمرينه</span></div>
      <svg class="chev" viewBox="0 0 24 24">${icon('chev')}</svg>
    </button>

    <div class="section-head"><h3>المدرب الذكي</h3><button class="link" data-go="coach">افتح الشات</button></div>
    <button class="row-card coach-row" data-go="coach">
      <div class="ex-ico"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H8l-4 3v-6a8 8 0 0 1 8-8h1a8 8 0 0 1 8 3z"/><path d="M9 12h.01M13 12h.01"/></svg></div>
      <div class="lib-main"><b>اسألني عن أي حاجة في التمرين</b><span>${window.Coach.available() ? 'شغّال بـ Gemini' : 'وضع تجريبي — مفتاح Gemini لسه مش متضاف'}</span></div>
      <svg class="chev" viewBox="0 0 24 24">${icon('chev')}</svg>
    </button>`;
}

/* ---------------- session picker ---------------- */
function openPicker() {
  S.modal = { type: 'picker' };
  renderModal();
}
function renderModal() {
  const m = $('#modal');
  if (!S.modal) { m.className = 'modal'; m.innerHTML = ''; return; }
  const t = S.modal.type;
  let inner = '';
  if (t === 'picker') {
    inner = `<h3>اختار الجلسة</h3><p class="modal-sub">الترتيب في البرنامج: ${PROG.sessions.map((s) => s.name).join(' → ')}. مفيش يوم مفروض — إنت اللي تختار.</p>
      <ul class="pick-list">${PROG.sessions.map((s) => {
        const st = sessionStats(s);
        return `<li><button class="pick" data-start="${s.id}"><div><b>${esc(s.ar)}</b><span>${st.ex} تمارين · ${st.sets} مجموعات · ${esc(s.name)}</span></div><svg class="chev" viewBox="0 0 24 24">${icon('chev')}</svg></button></li>`;
      }).join('')}</ul>
      <button class="btn btn-ghost btn-block" data-close="1">إلغاء</button>`;
  } else if (t === 'finish') {
    const s = S.session, done = doneSets(s);
    inner = `<h3>تنهي التمرينة؟</h3><p class="modal-sub">${esc(sessionById(s.sessionId).ar)} · ${done} مجموعة متسجلة · ${fmt(activeVolume(s) / 1000)} طن</p>
      <button class="btn btn-primary btn-block" data-finish="1">احفظ وانهي</button>
      <button class="btn btn-ghost btn-block mt8" data-close="1">لسه مكمل</button>`;
  } else if (t === 'confirm') {
    inner = `<h3>${esc(S.modal.title)}</h3><p class="modal-sub">${esc(S.modal.text || '')}</p>
      <button class="btn btn-primary btn-block" data-confirm="1">${esc(S.modal.ok || 'تمام')}</button>
      <button class="btn btn-ghost btn-block mt8" data-close="1">إلغاء</button>`;
  } else if (t === 'exercise') {
    const e = ex(S.modal.id);
    const last = lastPerformance(e.id), best = bestSet(e.id);
    const g = (window.GUIDE || {})[e.id] || {};
    const media = (window.MEDIA || {})[e.id];
    const mediaHTML = media ? `<div class="ex-media">
        ${media.imgs.map((src, i) => `<figure><img src="${src}" alt="${esc(e.ar)} ${i === 0 ? 'بداية' : 'نهاية'} الحركة" loading="lazy"><figcaption>${i === 0 ? 'بداية الحركة' : 'نهاية الحركة'}</figcaption></figure>`).join('')}
      </div>` : `<p class="no-media">مفيش صورة مطابقة للتمرين ده في المكتبة، عشان كده مش حاطين صورة غلط.</p>`;
    inner = `<div class="sheet-head"><div class="ex-ico"><svg viewBox="0 0 24 24">${icon('dumbbell')}</svg></div>
        <div><h3>${esc(e.ar)}</h3><span class="muted-sm" dir="ltr">${esc(e.en)}</span></div></div>
      ${mediaHTML}
      <div class="kv"><span>العضلة الأساسية</span><b>${esc(e.m)}</b></div>
      <div class="kv"><span>العضلات المساعدة</span><b>${esc(e.sec)}</b></div>
      <div class="kv"><span>الأداة</span><b>${esc(e.eq)}</b></div>
      ${g.steps ? `<div class="guide-block"><b>خطوات الأداء الصح</b><ol>${g.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
      ${g.mistakes ? `<div class="guide-block warn"><b>أخطاء شائعة</b><ul>${g.mistakes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${g.tricks ? `<div class="guide-block good"><b>تريكات الكوتش</b><ul>${g.tricks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${last ? `<div class="kv"><span>آخر مرة</span><b dir="ltr">${last.sets.map((x) => fmt(x.w) + '×' + x.r).join(' · ')}</b></div>` : ''}
      ${best ? `<div class="kv"><span>أفضل مجموعة</span><b dir="ltr">${fmt(best.w)} كجم × ${best.r}</b></div>` : ''}
      <button class="btn btn-ghost btn-block mt8" data-close="1">تمام</button>`;
  } else if (t === 'ready') {
    const rp = (window.READY || []).find((x) => x.id === S.modal.id);
    inner = !rp ? '<p>البرنامج مش موجود.</p>' : `<h3>${esc(rp.name)}</h3>
      <p class="modal-sub">${esc(rp.level)} · ${rp.days} أيام · ${esc(rp.split)}<br>${esc(rp.who)}</p>
      <p class="prog-note">${esc(rp.note)}</p>
      ${rp.sessions.map((s2) => `<div class="edit-sess"><div class="edit-sess-head"><b>${esc(s2.ar)}</b><span>${s2.ex.length} تمارين</span></div>
        ${s2.ex.map((e2) => { const ws = e2.sets.filter((x) => x.t !== 'w'); return `<div class="edit-row"><div class="edit-name"><b>${esc(ex(e2.id).ar)}</b><span>${esc(ex(e2.id).m)}</span></div><div class="edit-ctrl"><span class="mini-lab" dir="ltr">${ws.length} × ${ws[0] ? (ws[0].repsLabel || ws[0].r) : 10}</span><span class="mini-lab">راحة ${ws[0] ? ws[0].rest : 90}ث</span></div></div>`; }).join('')}
      </div>`).join('')}
      <button class="btn btn-primary btn-block mt8" data-useready="${rp.id}">خلّيه برنامجي (وتعدّله بعدين)</button>
      <button class="btn btn-ghost btn-block mt8" data-close="1">إغلاق</button>`;
  } else if (t === 'prog') {
    inner = progModalInner(programById(S.modal.id));
  } else if (t === 'addEx') {
    inner = `<h3>ضيف تمرين</h3><p class="modal-sub">اختار من المكتبة (${window.EXERCISES.length} تمرين)</p>
      <div class="search"><svg viewBox="0 0 24 24">${icon('search')}</svg><input id="addExSearch" placeholder="دوّر على تمرين…"></div>
      <ul class="lib-list pick-ex" id="addExList">${addExItems('')}</ul>
      <button class="btn btn-ghost btn-block mt8" data-close="1">إلغاء</button>`;
  }
  m.innerHTML = `<div class="modal-card">${inner}</div>`;
  m.className = 'modal open';
}
function closeModal() { S.modal = null; renderModal(); }

/* ---------------- log screen ---------------- */
const doneSets = (s) => (s ? s.exercises.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0) : 0);
const totalSets = (s) => (s ? s.exercises.reduce((a, e) => a + e.sets.length, 0) : 0);
const activeVolume = (s) => (s ? s.exercises.reduce((a, e) => a + e.sets.reduce((b, x) => b + (x.done && x.w ? x.w * x.r : 0), 0), 0) : 0);

function buildDraft(sessionId) {
  const sess = sessionById(sessionId);
  return {
    sessionId, startedAt: new Date().toISOString(),
    exercises: sess.ex.map((e) => {
      const last = lastPerformance(e.id);
      const lw = last ? (WORKING(last.sets)[0] || last.sets[0]).w : null;
      return { id: e.id, sets: e.sets.map((s) => ({ t: s.t, r: s.r, w: lw != null ? lw : null, ref: s.w, rest: s.rest || null, done: false })) };
    })
  };
}
async function startSession(sessionId) {
  const existing = S.data.draft;
  const launch = async () => {
    S.session = existing && existing.sessionId === sessionId ? existing : buildDraft(sessionId);
    if (!existing || existing.sessionId !== sessionId) await Store.saveDraft(S.session);
    S.data.draft = S.session;
    closeModal();
    go('log');
  };
  if (existing && existing.sessionId !== sessionId) {
    S.modal = { type: 'confirm', title: 'عندك تمرينة مفتوحة', text: 'لو بدأت جلسة تانية، التمرينة المفتوحة هتتقفل من غير حفظ. تحب تكملها؟', ok: 'ابدأ الجلسة الجديدة', onConfirm: launch };
    renderModal();
    return;
  }
  launch();
}
function saveDraftSoon() {
  clearTimeout(S.draftTimer);
  S.draftTimer = setTimeout(() => { if (S.session) { S.data.draft = S.session; Store.saveDraft(S.session); } }, 250);
}

function renderLog() {
  if (!S.session) S.session = S.data.draft || buildDraft(nextSession().id);
  const s = S.session, sess = sessionById(s.sessionId);
  const done = doneSets(s), total = totalSets(s);
  const rest = s.exercises.flatMap((e) => e.sets).find((x) => x.rest);
  const restDefault = (rest && rest.rest) || S.data.settings.rest || 90;

  $('#logHead').innerHTML = `
    <button class="icon-btn" data-go="home" aria-label="رجوع"><svg viewBox="0 0 24 24">${icon('back')}</svg></button>
    <div class="log-title"><b>${esc(sess.ar)}</b><span id="sessionClock">0:00</span></div>
    <button class="icon-btn" data-finish-open="1" aria-label="إنهاء"><svg viewBox="0 0 24 24">${icon('check')}</svg></button>`;

  $('#logBody').innerHTML = `
    <div class="progress-head"><span>${esc(sess.name)} · ${s.exercises.length} تمارين</span><b id="setProgress">${done} من ${total} مجموعات</b></div>
    <div class="bar"><i id="setBar" style="width:${total ? Math.round(done / total * 100) : 0}%"></i></div>

    <div id="restCard" class="rest-card" style="display:none">
      <div class="ring"><svg viewBox="0 0 40 40"><circle class="ring-bg" cx="20" cy="20" r="16"/><circle class="ring-fg" id="ringFg" cx="20" cy="20" r="16"/></svg><b id="restTime">${tstr(restDefault)}</b></div>
      <div class="rest-txt"><b>راحة بين المجموعات</b><span id="restHint">المجموعة اللي بعدها جاهزة</span></div>
      <button class="ghost-mini" data-rest-skip="1">تخطّي</button>
    </div>

    ${s.exercises.map((e, ei) => {
      const info = ex(e.id), last = lastPerformance(e.id);
      const wsets = e.sets.filter((x) => x.t !== 'w').length;
      return `<div class="ex-card">
        <button class="ex-head" data-exinfo="${e.id}">
          <div class="ex-ico"><svg viewBox="0 0 24 24">${icon('dumbbell')}</svg></div>
          <div class="ex-head-txt"><h2>${esc(info.ar)}</h2><p>${esc(info.m)} · ${esc(info.eq)} · ${wsets} مجموعات شغل</p></div>
          <svg class="chev" viewBox="0 0 24 24">${icon('chev')}</svg>
        </button>
        ${last ? `<div class="last-perf"><svg viewBox="0 0 24 24">${icon('clock')}</svg>آخر مرة: <span dir="ltr">${last.sets.map((x) => fmt(x.w || 0) + '×' + x.r).join(' · ')}</span></div>`
          : (e.sets.some((x) => x.ref != null) ? `<div class="last-perf ref"><svg viewBox="0 0 24 24">${icon('clock')}</svg>وزن البرنامج للاسترشاد: <span dir="ltr">${e.sets.map((x) => (x.ref == null ? '—' : fmt(x.ref)) + '×' + x.r).join(' · ')}</span></div>` : '')}
        <div class="sets-head"><span>المجموعة</span><span>الوزن كجم</span><span>العدات</span><span></span></div>
        ${e.sets.map((x, i) => `
          <div class="set-row ${x.done ? 'done' : ''}" data-ex="${e.id}" data-i="${i}">
            <span class="set-n ${x.t === 'w' ? 'warm' : ''}">${x.t === 'w' ? 'W' : i + 1}</span>
            <div class="step"><button data-w="1">+</button><b>${x.w == null ? '—' : fmt(x.w)}</b><button data-w="-1">−</button></div>
            <div class="step"><button data-r="1">+</button><b>${x.r}</b><button data-r="-1">−</button></div>
            <button class="check" data-check="1" aria-label="تم"><svg viewBox="0 0 24 24">${icon('check')}</svg></button>
          </div>`).join('')}
        <button class="ghost-mini add-set" data-addset="${e.id}">+ أضف مجموعة</button>
      </div>`;
    }).join('')}

    <button class="btn btn-primary btn-block mt12" data-finish-open="1">إنهاء التمرينة</button>`;

  startClock();
  paintRest();
}
function startClock() {
  clearInterval(S.clockInt);
  const tick = () => {
    const el = $('#sessionClock');
    if (!el || !S.session) return;
    const sec = Math.max(0, Math.round((Date.now() - new Date(S.session.startedAt).getTime()) / 1000));
    el.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  };
  tick();
  S.clockInt = setInterval(tick, 1000);
}

function restStart(sec) {
  S.restTotal = sec; S.restLeft = sec;
  clearInterval(S.restInt);
  const card = $('#restCard');
  if (card) card.style.display = '';
  paintRest();
  S.restInt = setInterval(() => {
    S.restLeft -= 1;
    if (S.restLeft <= 0) { restStop(true); return; }
    paintRest();
  }, 1000);
}
function paintRest() {
  const time = $('#restTime'), ring = $('#ringFg'), card = $('#restCard');
  if (!time || !ring || !card) return;
  time.textContent = tstr(Math.max(0, S.restLeft));
  ring.style.strokeDashoffset = String(100.5 * (1 - Math.max(0, S.restLeft) / (S.restTotal || 1)));
}
function restStop(finished) {
  clearInterval(S.restInt); S.restInt = null;
  if (finished) { S.restLeft = 0; paintRest(); toast('خلصت الراحة، يلا المجموعة اللي بعدها'); }
  const card = $('#restCard');
  if (card && finished) setTimeout(() => { if (card) card.style.display = 'none'; }, 1200);
}

function updateSetUI() {
  const s = S.session;
  const done = doneSets(s), total = totalSets(s);
  const p = $('#setProgress'), b = $('#setBar');
  if (p) p.textContent = `${done} من ${total} مجموعات`;
  if (b) b.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
}

async function finishSession() {
  const s = S.session;
  const exercises = s.exercises
    .map((e) => ({ id: e.id, sets: e.sets.filter((x) => x.done).map((x) => ({ w: x.w, r: x.r, t: x.t })) }))
    .filter((e) => e.sets.length);
  if (!exercises.length) { closeModal(); toast('علّم مجموعة واحدة على الأقل قبل الحفظ', 'warn'); return; }
  const durationSec = Math.max(60, Math.round((Date.now() - new Date(s.startedAt).getTime()) / 1000));
  await Store.addWorkout({ date: new Date().toISOString(), sessionId: s.sessionId, durationSec, exercises });
  const prog = activeProgram();
  const idx = prog.sessions.findIndex((x) => x.id === s.sessionId);
  await Store.saveProgram({ rotation: (idx + 1) % prog.sessions.length });
  await Store.clearDraft();
  await loadUserData();
  S.session = null; closeModal();
  S.ptab = 'history';
  go('progress');
  toast('تمرينة اتحفظت');
}

/* ---------------- library ---------------- */
function renderLibrary() {
  const q = ($('#libSearch') && $('#libSearch').value) || '';
  const chip = $('#libChips .chip.is-on');
  const muscle = chip ? chip.dataset.muscle : 'all';
  const term = q.trim();
  const rows = window.EXERCISES.filter((e) =>
    (muscle === 'all' || e.m === muscle) &&
    (!term || e.ar.includes(term) || e.en.toLowerCase().includes(term.toLowerCase()) || e.sec.includes(term)));
  $('#libCount').textContent = window.EXERCISES.length + ' تمرين';
  $('#libList').innerHTML = rows.map((e) => {
    const media = (window.MEDIA || {})[e.id];
    return `<li><button class="lib-item" data-exinfo="${e.id}">
      ${media ? `<img class="lib-thumb" src="${media.imgs[0]}" alt="" loading="lazy">` : `<div class="ex-ico"><svg viewBox="0 0 24 24">${icon('dumbbell')}</svg></div>`}
      <div class="lib-main"><b>${esc(e.ar)}</b><span>${esc(e.sec)} · ${esc(e.eq)}</span></div>
      <span class="lib-tag">${esc(e.m)}</span>
    </button></li>`; }).join('');
  $('#libEmpty').hidden = rows.length > 0;
}

/* ---------------- progress: history / PRs / stats ---------------- */
function prList() {
  const map = new Map();
  S.data.workouts.forEach((w) => (w.exercises || []).forEach((e) => e.sets.forEach((s) => {
    if (!s.w) return;
    const e1 = s.w * (1 + s.r / 30);
    const cur = map.get(e.id);
    if (!cur || e1 > cur.e1) map.set(e.id, { id: e.id, w: s.w, r: s.r, e1, date: w.date });
  })));
  return Array.from(map.values()).sort((a, b) => b.e1 - a.e1);
}
const countPRs = () => prList().length;

function renderProgress() {
  const tab = S.ptab;
  $$('#ptabs .seg').forEach((b) => b.classList.toggle('is-on', b.dataset.ptab === tab));
  const body = $('#progressBody');
  if (tab === 'history') {
    const ws = S.data.workouts;
    body.innerHTML = ws.length ? ws.map((w) => {
      const sess = sessionById(w.sessionId);
      return `<div class="hist-card">
        <button class="hist-main" data-workout="${w.id}">
          <div class="hist-top"><b>${esc(sess.ar)}</b><span class="hist-date">${dstr(w.date)}</span></div>
          <div class="hist-meta"><span>${workoutSets(w)} مجموعات</span><i></i><span>${fmt(workoutVolume(w) / 1000)} طن</span><i></i><span>${Math.round(w.durationSec / 60)} دقيقة</span></div>
        </button>
        <button class="icon-btn sm" data-delworkout="${w.id}" aria-label="حذف"><svg viewBox="0 0 24 24">${icon('trash')}</svg></button>
      </div>`;
    }).join('') : emptyBox('مفيش تمرينات في السجل', 'أول ما تخلّص تمرينة هتتحفظ هنا بكل مجموعاتها.');
  } else if (tab === 'prs') {
    const prs = prList();
    body.innerHTML = prs.length ? `<div class="pr-head">أفضل رقم لكل تمرين — الترتيب بأقصى قوة تقديرية (1RM)</div>` + prs.map((p, i) => {
      const e = ex(p.id);
      return `<div class="pr-row">
        <span class="pr-rank">${i + 1}</span>
        <div class="lib-main"><b>${esc(e.ar)}</b><span>${esc(e.m)} · ${dstr(p.date)}</span></div>
        <div class="pr-val"><b dir="ltr">${fmt(p.w)}×${p.r}</b><span dir="ltr">1RM ≈ ${fmt(p.e1)}</span></div>
      </div>`;
    }).join('') : emptyBox('مفيش أرقام قياسية لسه', 'سجّل أوزانك في التمرينة وهنحسب لك أفضل مجموعة وأقصى قوة تقديرية.');
  } else {
    body.innerHTML = renderStats();
  }
}

function renderStats() {
  const ws = S.data.workouts;
  if (!ws.length) return emptyBox('مفيش إحصائيات لسه', 'بعد أول تمرينة هتلاقي هنا حجم الأسبوع وتوزيع العضلات.');
  const weeks = [];
  const today = startOfDay(Date.now());
  for (let i = 7; i >= 0; i--) {
    const end = today - i * 7 * 86400000, start = end - 7 * 86400000;
    const vol = ws.filter((w) => { const t = new Date(w.date).getTime(); return t > start && t <= end + 86400000; }).reduce((a, w) => a + workoutVolume(w), 0);
    const dd = new Date(end);
    weeks.push({ vol, label: dd.getDate() + '/' + (dd.getMonth() + 1) });
  }
  const max = Math.max(...weeks.map((w) => w.vol), 1);
  const totalSets = ws.reduce((a, w) => a + workoutSets(w), 0);
  const avgMin = Math.round(ws.reduce((a, w) => a + w.durationSec, 0) / ws.length / 60);
  const muscle = {};
  ws.forEach((w) => (w.exercises || []).forEach((e) => { const m = ex(e.id).m; muscle[m] = (muscle[m] || 0) + e.sets.length; }));
  const mMax = Math.max(...Object.values(muscle), 1);
  const order = ['صدر', 'ظهر', 'أرجل', 'كتف', 'بايسبس', 'ترايسبس', 'بطن'];

  return `
    <div class="stats">
      <div class="stat"><span class="stat-k">إجمالي التمرينات</span><b class="stat-v">${ws.length}</b><em>من أول يوم</em></div>
      <div class="stat"><span class="stat-k">متوسط المدة</span><b class="stat-v">${avgMin}<span>دقيقة</span></b><em>للتمرينة</em></div>
      <div class="stat"><span class="stat-k">إجمالي المجموعات</span><b class="stat-v">${totalSets}</b><em>مجموعة متسجلة</em></div>
      <div class="stat"><span class="stat-k">حجم الشهر</span><b class="stat-v">${fmt(weekVolume(30) / 1000)}<span>طن</span></b><em>آخر 30 يوم</em></div>
    </div>
    <div class="section-head"><h3>الحجم الأسبوعي</h3></div>
    <div class="chart">
      ${weeks.map((w) => `<div class="bar-col"><span class="bar-v">${fmt(w.vol / 1000)}</span><div class="bar-t">${w.vol ? `<i style="height:${Math.round(w.vol / max * 100)}%"></i>` : ''}</div><span class="bar-l">${w.label}</span></div>`).join('')}
    </div>
    <div class="section-head"><h3>توزيع العضلات</h3><span class="muted-sm">بالمجموعات</span></div>
    ${order.filter((m) => muscle[m]).map((m) => `
      <div class="mrow"><span>${m}</span><div class="mbar"><i style="width:${Math.round(muscle[m] / mMax * 100)}%"></i></div><b>${muscle[m]}</b></div>`).join('')}`;
}

const emptyBox = (t, s) => `<div class="empty"><b>${esc(t)}</b><span>${esc(s)}</span></div>`;

/* ---------------- programs ---------------- */
function allPrograms() {
  return [{ id: 'pplul', name: PROG.name, source: 'imported', sessions: PROG.sessions, note: PROG.note, imported: true }]
    .concat((S.data.programs || []).map((p) => Object.assign({}, p, { imported: false })));
}
function programById(id) { return allPrograms().find((p) => p.id === id) || PROG; }

function renderPrograms() {
  const active = activeProgram();
  const mine = S.data.programs || [];
  $('#programsBody').innerHTML = `
    <div class="prog-card">
      <div class="prog-top"><span class="pill">برنامجك الحالي</span><span class="hero-tag">${active.source === 'ai' ? 'من المدرب الذكي' : esc(PROG.sourceName)}</span></div>
      <h2 class="hero-title">${esc(active.name)}</h2>
      <p class="hero-meta">${active.sessions.length} جلسات · ${active.sessions.reduce((a, s) => a + s.ex.length, 0)} تمارين</p>
      ${active.note ? `<p class="prog-note">${esc(active.note)}</p>` : ''}
      ${active.progression ? `<p class="prog-note">${esc(active.progression)}</p>` : ''}
      <button class="btn btn-ghost btn-block mt8" data-program="${active.id}">شوف الجلسات والتعديل</button>
    </div>

    <div class="section-head"><h3>جداول جاهزة</h3><span class="muted-sm">${(window.READY || []).length} برنامج</span></div>
    <div class="ready-grid">
      ${(window.READY || []).map((rp) => `<button class="ready-card" data-ready="${rp.id}">
        <b>${esc(rp.split)}</b>
        <span>${rp.days} أيام · ${esc(rp.level)}</span>
        <em>${rp.sessions.length} جلسات</em>
      </button>`).join('')}
    </div>

    <div class="section-head"><h3>البرامج المستوردة</h3><span class="muted-sm">مستورد</span></div>
    <div class="sess-card">
      <button class="sess-head" data-program="pplul">
        <div><b>${esc(PROG.name)}</b><span>${PROG.sessions.length} جلسات · ${esc(PROG.level)} · ${esc(PROG.sourceName)}</span></div>
        <svg class="chev" viewBox="0 0 24 24">${icon('chev')}</svg>
      </button>
      <p class="prog-note">${esc(PROG.note)}</p>
      ${S.data.activeProgramId === 'pplul' ? '<p class="tag-on">ده برنامجك الحالي</p>' : `<button class="btn btn-ghost btn-block mt8" data-activate="pplul">خلّيه برنامجي الحالي</button>`}
    </div>

    <div class="section-head"><h3>برامجي</h3><span class="muted-sm">${mine.length} برنامج</span></div>
    ${mine.length ? mine.map((p) => `
      <div class="sess-card">
        <button class="sess-head" data-program="${p.id}">
          <div><b>${esc(p.name)}</b><span>${p.sessions.length} جلسات · ${p.source === 'ai' ? 'من المدرب الذكي' : 'مبني يدوي'}</span></div>
          <svg class="chev" viewBox="0 0 24 24">${icon('chev')}</svg>
        </button>
        ${S.data.activeProgramId === p.id ? '<p class="tag-on">ده برنامجك الحالي</p>' : `<button class="btn btn-ghost btn-block mt8" data-activate="${p.id}">خلّيه برنامجي الحالي</button>`}
      </div>`).join('')
      : `<div class="empty"><b>مفيش برنامج خاص بك لسه</b><span>اطلب من المدرب الذكي يبني لك برنامج على مقاسك، وهيظهر هنا وتقدر تعدّله.</span></div>`}
    <button class="btn btn-primary btn-block mt12" data-go="coach">اعمل برنامج جديد بالمدرب الذكي</button>`;
}

function openProgram(id) {
  S.modal = { type: 'prog', id };
  renderModal();
}
function progModalInner(p) {
  const editable = !p.imported;
  return `
    ${editable ? `<label class="field"><span>اسم البرنامج</span><input id="progName" value="${esc(p.name)}" maxlength="40"></label>` : `<h3>${esc(p.name)}</h3>`}
    <p class="modal-sub">${p.sessions.length} جلسات · ${p.sessions.reduce((a, s) => a + s.ex.length, 0)} تمارين${p.imported ? ' · برنامج مستورد زي ما هو من المصدر' : ' · قابل للتعديل'}</p>
    ${p.sessions.map((s) => `
      <div class="edit-sess">
        <div class="edit-sess-head"><b>${esc(s.ar)}</b><span>${s.ex.length} تمارين</span></div>
        ${s.ex.map((e, i) => {
          const ws = e.sets.filter((x) => x.t !== 'w');
          const reps = ws.length ? ws[0].r : 10;
          return `<div class="edit-row">
            <div class="edit-name"><b>${esc(ex(e.id).ar)}</b><span>${esc(ex(e.id).m)}</span></div>
            ${editable ? `
              <div class="edit-ctrl">
                <div class="mini-step"><button data-pedit="sets" data-dir="-1" data-sid="${s.id}" data-ex="${e.id}">−</button><b>${ws.length}</b><button data-pedit="sets" data-dir="1" data-sid="${s.id}" data-ex="${e.id}">+</button></div>
                <span class="mini-lab">مجموعة</span>
                <div class="mini-step"><button data-pedit="reps" data-dir="-1" data-sid="${s.id}" data-ex="${e.id}">−</button><b>${reps}</b><button data-pedit="reps" data-dir="1" data-sid="${s.id}" data-ex="${e.id}">+</button></div>
                <span class="mini-lab">عدة</span>
                <button class="mini-del" data-pdelex="${i}" data-sid="${s.id}" aria-label="احذف">✕</button>
              </div>` : `<div class="edit-ctrl"><span class="mini-lab" dir="ltr">${ws.length} × ${reps}</span></div>`}
          </div>`;
        }).join('')}
        ${editable ? `<button class="ghost-mini add-set" data-padd="${s.id}">+ ضيف تمرين</button>` : ''}
      </div>`).join('')}
    ${editable ? `
      <button class="btn btn-primary btn-block mt8" data-activate="${p.id}">خلّيه برنامجي الحالي</button>
      <button class="btn btn-ghost btn-block mt8" data-pdelete="${p.id}">احذف البرنامج</button>` : `
      <button class="btn btn-primary btn-block mt8" data-activate="pplul">خلّيه برنامجي الحالي</button>`}
    <button class="btn btn-ghost btn-block mt8" data-close="1">إغلاق</button>`;
}

/* ---------------- المدرب الذكي ---------------- */
const COACH_INTRO = 'أهلاً أنا كابتن باتشينو. اسألني عن الحجم أو الشدة أو العدات أو التدرج، أو اضغط «ابني لي برنامج» وأنا أعملك برنامج على مقاسك.';
const FLOW = [
  { key: 'goal', q: 'هدفك إيه من التمرين؟', chips: ['تضخيم', 'قوة', 'خسارة دهون'] },
  { key: 'days', q: 'كام يوم تقدر تتمرن في الأسبوع؟', chips: ['2', '3', '4', '5', '6'] },
  { key: 'equipment', q: 'الأدوات المتاحة عندك؟', chips: ['جيم كامل', 'دمبل بس', 'بيت وأدوات بسيطة', 'وزن الجسم'] },
  { key: 'level', q: 'مستواك في التمرين؟', chips: ['مبتدئ', 'متوسط', 'متقدم'] }
];
const DEF_CHIPS = ['ابني لي برنامج', 'الحجم الأسبوعي', 'الراحة بين المجموعات', 'إزاي أزوّد الأوزان؟'];

function coachState() {
  if (!S.coach) {
    const saved = (S.data.coach || []).filter((m) => m && m.text);
    S.coach = {
      msgs: saved.length ? saved : [{ role: 'assistant', text: COACH_INTRO }],
      chips: DEF_CHIPS.slice(), busy: false, flow: null, pending: null
    };
  }
  return S.coach;
}
function renderCoach() {
  const c = coachState();
  $('#coachStatus').innerHTML = window.Coach.available()
    ? '<span class="dot-on"></span> شغّال بـ Gemini'
    : '<span class="dot-off"></span> وضع تجريبي';
  $('#coachBanner').innerHTML = window.Coach.available() ? '' :
    `<div class="dev-box"><b>مفتاح Gemini مش متضاف.</b> الردود دلوقتي من قاعدة معرفة محلية مبنية على منهجية البرنامج، مش من Gemini. ضيف المفتاح في <span dir="ltr">js/config.js</span> عشان المدرب يشتغل بالكامل.</div>`;
  $('#chatLog').innerHTML = c.msgs.map((m) => `
    <div class="msg ${m.role}"><div class="bubble">${esc(m.text).replace(/\n/g, '<br>')}</div></div>`).join('') +
    (c.busy ? '<div class="msg assistant"><div class="bubble typing"><i></i><i></i><i></i></div></div>' : '') +
    (c.pending ? `<div class="prog-mini">
        <b>${esc(c.pending.name)}</b>
        <span>${c.pending.sessions.length} جلسات · ${c.pending.sessions.reduce((a, s) => a + s.ex.length, 0)} تمارين</span>
        <button class="btn btn-primary btn-block mt8" data-saveprog="1">احفظه في برامجي</button>
      </div>` : '');
  $('#coachChips').innerHTML = c.chips.map((x) => `<button class="chip" data-chip="${esc(x)}">${esc(x)}</button>`).join('');
  const log = $('#chatLog');
  log.scrollTop = log.scrollHeight;
}
function pushCoach(role, text) {
  const c = coachState();
  c.msgs.push({ role, text });
  Store.saveCoach(c.msgs);
}
function coachAskStep() {
  const c = coachState();
  const step = FLOW[c.flow.i];
  pushCoach('assistant', step.q);
  c.chips = step.chips.slice();
  renderCoach();
}
async function coachSend(text) {
  const c = coachState();
  const t = String(text || '').trim();
  if (!t || c.busy) return;
  pushCoach('user', t);
  c.chips = [];
  if (/^(ابني|اعمل|عايز).*(برنامج)|^برنامج/.test(t) || t === 'ابني لي برنامج') {
    c.flow = { i: 0, answers: {} };
    pushCoach('assistant', 'تمام أربع أسئلة سريعة وأعملك البرنامج.');
    c.busy = false; renderCoach(); coachAskStep(); return;
  }
  if (c.flow) return flowAnswer(t);
  c.busy = true; renderCoach();
  const history = c.msgs.slice(-10, -1).map((m) => ({ role: m.role, text: m.text }));
  const r = await window.Coach.reply(history, t);
  c.busy = false;
  pushCoach('assistant', r.text);
  c.chips = DEF_CHIPS.slice();
  renderCoach();
}
async function flowAnswer(text) {
  const c = coachState();
  const step = FLOW[c.flow.i];
  c.flow.answers[step.key] = text;
  c.flow.i += 1;
  c.chips = [];
  if (c.flow.i < FLOW.length) { coachAskStep(); return; }
  const ans = c.flow.answers;
  c.busy = true; renderCoach();
  let p = null;
  if (window.Coach.available()) { try { p = await window.Coach.buildProgramAI(ans); } catch (e) { p = null; } }
  if (!p) p = window.Coach.buildProgram(ans);
  c.busy = false; c.flow = null; c.pending = p;
  pushCoach('assistant', 'جاهز! ده برنامجك:\n' + p.name + '\n' + p.note + '\n' + p.progression);
  c.chips = ['وريني الجلسات', 'ابني لي برنامج'];
  renderCoach();
}
async function savePendingProgram() {
  const c = coachState();
  if (!c.pending) return;
  await Store.addProgram(c.pending);
  const savedName = c.pending.name;
  c.pending = null;
  await loadUserData();
  pushCoach('assistant', 'اتحفظ في «برامجي» تقدر تعدّل المجموعات والعدات أو تخلّيه برنامجك الحالي من شاشة البرامج.');
  c.chips = ['افتح برامجي', 'ابني لي برنامج'];
  renderCoach();
  toast('اتحفظ: ' + savedName);
}

/* ---------------- coach mode (كوتش ↔ عميل) ---------------- */
function renderClients() {
  const me = Store.currentUser().email;
  const clients = Store.clientsOf(me);
  const myPrograms = (S.data.programs || []);
  const ready = (window.READY || []);
  $('#clientsBody').innerHTML = `
    <div class="dev-box"><b>العلاقة كوتش↔عميل شغالة على الجهاز ده دلوقتي.</b> أول ما Supabase يتربط (بعد تشغيل schema.sql)، البرنامج هيتزامن وبيانات العميل هتظهر لك من حسابه على أي جهاز — بنفس الصلاحيات: العميل يشوف بياناته بس، والكوتش يشوف عملاءه بس.</div>

    <div class="section-head"><h3>اربط عميل ببرنامج</h3></div>
    <label class="field"><span>إيميل العميل</span>
      <input id="clientEmail" type="email" dir="ltr" placeholder="client@gmail.com" autocomplete="off">
    </label>
    <label class="field"><span>البرنامج</span>
      <select id="clientProgram" class="select">
        ${myPrograms.length ? `<optgroup label="برامجي">${myPrograms.map((p) => `<option value="my:${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>` : ''}
        <optgroup label="جداول جاهزة">${ready.map((p) => `<option value="ready:${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>
      </select>
    </label>
    <button class="btn btn-primary btn-block" data-addclient="1">اربط العميل</button>

    <div class="section-head"><h3>عملائي</h3><span class="muted-sm">${clients.length} عميل</span></div>
    ${clients.length ? clients.map((c) => {
      const d = Store.clientData(c.email);
      const wk = d ? (d.workouts || []) : [];
      return `<div class="sess-card">
        <div class="sess-head"><div><b dir="ltr">${esc(c.email)}</b><span>${c.programs.length} برنامج · ${wk.length} تمرينة متسجلة</span></div></div>
        <div class="sess-ex">${c.programs.map((a) => `<span>${esc(a.program.name)}</span>`).join('')}</div>
        <button class="btn btn-ghost btn-block mt8" data-clientview="${esc(c.email)}">شوف تقدمه</button>
      </div>`;
    }).join('') : `<div class="empty"><b>مفيش عملاء لسه</b><span>اكتب إيميل العميل، اختار برنامج، واضغط «اربط العميل» — أول ما يسجّل دخول هيظهر له البرنامج في «برامجي».</span></div>`}`;
}

/* ---------------- settings ---------------- */
function renderSettings() {
  const u = Store.currentUser();
  const st = S.data.settings;
  $('#settingsBody').innerHTML = `
    <div class="acct">
      <div class="avatar">${(st.name || u.email)[0].toUpperCase()}</div>
      <div class="acct-txt"><b>${esc(st.name || 'من غير اسم')}</b><span dir="ltr">${esc(u.email)}</span></div>
    </div>

    <label class="field"><span>اسمك (بيظهر في الترحيب)</span>
      <input id="setName" type="text" placeholder="اكتب اسمك" value="${esc(st.name)}" maxlength="30">
    </label>

    <div class="set-row-line">
      <div><b>مدة الراحة الافتراضية</b><span>بتُستخدم لو التمرين مش محدد له راحة</span></div>
      <div class="step sm"><button data-rest="1">+</button><b id="restVal">${st.rest}</b><button data-rest="-1">−</button></div>
    </div>

    <div class="section-head"><h3>المزامنة</h3></div>
    <div class="about">
      <div class="kv"><span>الحالة</span><b id="syncStateTxt">—</b></div>
      <div class="kv"><span>آخر مزامنة</span><b id="syncLast">—</b></div>
      <div class="kv"><span>الوضع</span><b>${Store.CONFIG.mode === 'supabase' ? 'متصل بالسيرفر' : (Store.CONFIG.mode === 'local' ? 'محلي على الجهاز' : 'اختبار')}</b></div>
    </div>
    <button class="row-card" data-sync="1"><div class="ex-ico"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4"/></svg></div><div class="lib-main"><b>زامن دلوقتي</b><span>يرفع التغييرات اللي في الانتظار</span></div></button>

    <div class="section-head"><h3>بياناتك</h3></div>
    <button class="row-card" data-export="1"><div class="ex-ico"><svg viewBox="0 0 24 24">${icon('out')}</svg></div><div class="lib-main"><b>نزّل نسخة من بياناتك</b><span>ملف JSON فيه تمريناتك وإعداداتك</span></div></button>
    <button class="row-card danger" data-wipe="1"><div class="ex-ico"><svg viewBox="0 0 24 24">${icon('trash')}</svg></div><div class="lib-main"><b>امسح كل بياناتي</b><span>التمرينات والسجل والأرقام القياسية</span></div></button>
    <button class="row-card" data-logout="1"><div class="ex-ico"><svg viewBox="0 0 24 24">${icon('out')}</svg></div><div class="lib-main"><b>تسجيل الخروج</b><span>هترجع لشاشة الدخول</span></div></button>

    <div class="section-head"><h3>عن التطبيق</h3></div>
    <div class="about">
      <div class="kv"><span>الإصدار</span><b dir="ltr">${esc((window.APP_CONFIG.app || {}).version || '1.0.0')}</b></div>
      <div class="kv"><span>المدرب الذكي</span><b>${window.Coach.available() ? 'Gemini شغّال' : 'وضع تجريبي (مفيش مفتاح)'}</b></div>
      <div class="kv"><span>البرنامج الحالي</span><b>${esc(activeProgram().name)}</b></div>
      <div class="kv"><span>المصدر</span><b dir="ltr">${esc(activeProgram().source === 'ai' ? 'المدرب الذكي' : PROG.sourceName)}</b></div>
      <div class="kv"><span>مكتبة التمارين</span><b>${window.EXERCISES.length} تمرين</b></div>
      <p class="prog-note warn">الحساب دلوقتي محلي على الجهاز (من غير سيرفر): الكود بيظهر في الشاشة بدل ما يتبعت على الجيميل، والبيانات محفوظة في المتصفح. لما نوصّل قاعدة البيانات، الكود هيتبعت على جيميلك وبياناتك هتتزامن بين الأجهزة.</p>
    </div>`;
  paintSync();
}

/* ---------------- interactions ---------------- */
document.addEventListener('click', async (ev) => {
  const t = ev.target.closest('[data-go],[data-start],[data-pick],[data-close],[data-confirm],[data-finish],[data-finish-open],[data-exinfo],[data-w],[data-r],[data-check],[data-addset],[data-rest-skip],[data-tab],[data-ptab],[data-delworkout],[data-workout],[data-program],[data-ready],[data-addclient],[data-clientview],[data-useready],[data-activate],[data-pdelete],[data-pedit],[data-pdelex],[data-padd],[data-addex],[data-chip],[data-saveprog],[data-export],[data-wipe],[data-logout],[data-rest],[data-sync],#authSend,#authVerify,#authResend,#authChange,#coachSend');
  if (!t) return;
  const d = t.dataset;

  if (d.go) return go(d.go);
  if (d.start) return startSession(d.start);
  if (d.pick) return openPicker();
  if (d.close) return closeModal();
  if (d.finishOpen) { if (!S.session) return; S.modal = { type: 'finish' }; return renderModal(); }
  if (d.finish) return finishSession();
  if (d.confirm) { const fn = S.modal && S.modal.onConfirm; closeModal(); if (fn) fn(); return; }
  if (d.exinfo) { S.modal = { type: 'exercise', id: d.exinfo }; return renderModal(); }
  if (d.session) return openSession(d.session);

  if (d.tab) return go(d.tab);
  if (d.ptab) { S.ptab = d.ptab; return renderProgress(); }

  if (d.w || d.r) {
    const row = t.closest('.set-row');
    const e = S.session.exercises.find((x) => x.id === row.dataset.ex);
    const set = e.sets[Number(row.dataset.i)];
    if (d.w) {
      const step = Number(d.w) * 2.5;
      set.w = Math.max(0, (set.w == null ? 0 : set.w) + step);
      t.parentElement.querySelector('b').textContent = set.w ? fmt(set.w) : '—';
    } else {
      set.r = Math.max(1, set.r + Number(d.r));
      t.parentElement.querySelector('b').textContent = set.r;
    }
    saveDraftSoon();
    return;
  }
  if (d.check) {
    const row = t.closest('.set-row');
    const e = S.session.exercises.find((x) => x.id === row.dataset.ex);
    const set = e.sets[Number(row.dataset.i)];
    set.done = !set.done;
    row.classList.toggle('done', set.done);
    updateSetUI(); saveDraftSoon();
    if (set.done) {
      restStart(set.rest || S.data.settings.rest || 90);
      const hint = $('#restHint');
      const next = S.session.exercises.find((x) => x.sets.some((y) => !y.done));
      if (hint) hint.textContent = next ? 'المجموعة اللي بعدها: ' + ex(next.id).ar : 'خلصت كل المجموعات';
    }
    return;
  }
  if (d.addset) {
    const e = S.session.exercises.find((x) => x.id === d.addset);
    const lastSet = e.sets[e.sets.length - 1] || { w: null, r: 10, t: 'n' };
    e.sets.push({ t: 'n', w: lastSet.w, r: lastSet.r, ref: null, rest: lastSet.rest || null, done: false });
    saveDraftSoon(); return renderLog();
  }
  if (d.restSkip) return restStop(false);

  if (d.workout) return openWorkout(d.workout);
  if (d.delworkout) {
    S.modal = { type: 'confirm', title: 'تحذف التمرينة؟', text: 'هتتشال من السجل ومن حساب أرقامك القياسية.', ok: 'احذف', onConfirm: async () => { await Store.deleteWorkout(d.delworkout); await loadUserData(); renderProgress(); toast('اتحذفت'); } };
    return renderModal();
  }
  if (d.rest) {
    const st = S.data.settings;
    st.rest = Math.min(300, Math.max(15, st.rest + Number(d.rest) * 15));
    $('#restVal').textContent = st.rest;
    await Store.saveSettings({ rest: st.rest });
    return;
  }
  if (d.sync) {
    const st = await Store.flush();
    paintSync();
    toast(st.pending ? 'لسه ' + st.pending + ' في الانتظار — جرّب لما الشبكة ترجع' : 'اتزامن');
    return;
  }
  if (d.export) {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'batshino-fitness-data.json';
    a.click(); URL.revokeObjectURL(a.href);
    return toast('الملف اتنزّل');
  }
  if (d.wipe) {
    S.modal = { type: 'confirm', title: 'تمسح كل بياناتك؟', text: 'التمرينات والسجل والإعدادات هتتشال نهائي. مفيش رجوع.', ok: 'امسح كل حاجة', onConfirm: async () => { Store.wipeUser(); await loadUserData(); go('home'); toast('اتمسحت'); } };
    return renderModal();
  }
  if (d.logout) {
    S.modal = { type: 'confirm', title: 'تخرج من الحساب؟', text: 'بياناتك هتفضل محفوظة، وهتحتاج كود جديد للدخول.', ok: 'اخرج', onConfirm: () => { Store.signOut(); S.data = null; S.session = null; S.coach = null; S.modal = null; closeModal(); go('auth'); } };
    return renderModal();
  }

  if (d.addclient) {
    const email = ($('#clientEmail') || {}).value || '';
    const val = ($('#clientProgram') || {}).value || '';
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) return toast('اكتب إيميل صحيح للعميل', 'warn');
    const [kind, id] = val.split(':');
    const prog = kind === 'my' ? (S.data.programs || []).find((p) => p.id === id) : (window.READY || []).find((p) => p.id === id);
    if (!prog) return toast('اختار برنامج', 'warn');
    await Store.assignProgram(email.trim(), prog);
    await loadUserData();
    renderClients();
    toast('اتربط — البرنامج هيظهر للعميل عند تسجيل دخوله');
    return;
  }
  if (d.clientview) {
    const email = d.clientview;
    const data = Store.clientData(email);
    const ws = data ? (data.workouts || []) : [];
    S.modal = { type: 'confirm', title: 'تقدّم العميل', text: '', ok: 'تمام' };
    $('#modal').innerHTML = `<div class="modal-card">
      <h3 dir="ltr" style="text-align:start">${esc(email)}</h3>
      <p class="modal-sub">${ws.length ? ws.length + ' تمرينة · آخر ' + ws.length + ' جلسة' : 'لسه مفيش تمرينات على الجهاز ده'}</p>
      ${ws.slice(0, 8).map((w) => `<div class="wrow"><b>${esc(sessionById(w.sessionId).ar)}</b><span>${dstr(w.date)} · ${workoutSets(w)} مجموعات · ${fmt(workoutVolume(w) / 1000)} طن</span></div>`).join('')}
      <button class="btn btn-ghost btn-block mt8" data-close="1">إغلاق</button></div>`;
    $('#modal').className = 'modal open';
    S.modal = { type: 'clientview' };
    return;
  }
  if (d.program) return openProgram(d.program);
  if (d.ready) { S.modal = { type: 'ready', id: d.ready }; return renderModal(); }
  if (d.useready) {
    const rp = (window.READY || []).find((x) => x.id === d.useready);
    if (!rp) return;
    const clone = JSON.parse(JSON.stringify(rp));
    clone.id = 'my-' + Date.now().toString(36);
    clone.source = 'ready';
    clone.name = rp.split + ' — ' + rp.days + ' أيام (' + rp.level + ')';
    clone.progression = 'التدرج: زوّد 2.5 كجم لما تعمل كل العدات بفورم كويس.';
    await Store.addProgram(clone);
    await loadUserData();
    closeModal();
    renderPrograms();
    toast('اتحفظ في برامجي');
    return;
  }
  if (d.activate) {
    await Store.setActiveProgram(d.activate);
    await loadUserData();
    closeModal(); renderPrograms(); toast('بقى برنامجك الحالي');
    return;
  }
  if (d.pdelete) {
    const id = d.pdelete;
    S.modal = { type: 'confirm', title: 'تحذف البرنامج؟', text: 'البرنامج هيتشال من برامجك. التمرينات اللي سجلتها هتفضل في السجل.', ok: 'احذف', onConfirm: async () => { await Store.deleteProgram(id); await loadUserData(); renderPrograms(); toast('اتحذف'); } };
    return renderModal();
  }
  if (d.pedit) {
    const p = S.data.programs.find((x) => x.id === S.modal.id);
    if (!p) return;
    const sess = p.sessions.find((x) => x.id === d.sid);
    const item = sess && sess.ex.find((x) => x.id === d.ex);
    if (!item) return;
    const dir = Number(d.dir);
    if (d.pedit === 'sets') {
      const ws = item.sets.filter((x) => x.t !== 'w');
      if (dir > 0) item.sets.push({ t: 'n', w: null, r: ws.length ? ws[0].r : 10, rest: ws.length ? ws[0].rest : 90 });
      else if (ws.length > 1) { const idx = item.sets.map((x) => x.t).lastIndexOf('n'); item.sets.splice(idx, 1); }
    } else {
      item.sets.forEach((x) => { if (x.t !== 'w') x.r = Math.max(1, x.r + dir); });
    }
    await Store.updateProgram(p.id, { sessions: p.sessions });
    await loadUserData();
    S.modal = { type: 'prog', id: p.id };
    return renderModal();
  }
  if (d.pdelex !== undefined && d.pdelex !== null && d.sid) {
    const p = S.data.programs.find((x) => x.id === S.modal.id);
    if (!p) return;
    const sess = p.sessions.find((x) => x.id === d.sid);
    sess.ex.splice(Number(d.pdelex), 1);
    await Store.updateProgram(p.id, { sessions: p.sessions });
    await loadUserData();
    S.modal = { type: 'prog', id: p.id };
    return renderModal();
  }
  if (d.padd) { S.modal = { type: 'addEx', pid: S.modal.id, sid: d.padd }; return renderModal(); }
  if (d.addex) {
    const p = S.data.programs.find((x) => x.id === S.modal.pid);
    if (!p) return;
    const sess = p.sessions.find((x) => x.id === S.modal.sid);
    sess.ex.push({ id: d.addex, sets: [{ t: 'n', w: null, r: 10, rest: 90 }, { t: 'n', w: null, r: 10, rest: 90 }, { t: 'n', w: null, r: 10, rest: 90 }] });
    await Store.updateProgram(p.id, { sessions: p.sessions });
    await loadUserData();
    S.modal = { type: 'prog', id: p.id };
    return renderModal();
  }
  if (d.chip) return coachSend(d.chip);
  if (d.saveprog) return savePendingProgram();
  if (t.id === 'coachSend') { const i = $('#coachInput'); if (i) { const v = i.value; i.value = ''; return coachSend(v); } return; }
  if (t.id === 'authSend') return sendCode();
  if (t.id === 'authVerify') return verifyCode();
  if (t.id === 'authChange') { S.auth.stage = 'email'; return renderAuth(); }
  if (t.id === 'authResend') { const r = await Store.requestCode(S.auth.email); if (r.ok) { S.auth.devCode = r.devCode || ''; S.auth.timer = 30; renderAuth(); } return; }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'libSearch') renderLibrary();
  if (e.target.id === 'setName') { S.data.settings.name = e.target.value; Store.saveSettings({ name: e.target.value }); }
  if (e.target.id === 'addExSearch') { const l = $('#addExList'); if (l) l.innerHTML = addExItems(e.target.value); }
  if (e.target.id === 'progName' && S.modal && S.modal.type === 'prog') {
    const p = S.data.programs.find((x) => x.id === S.modal.id);
    if (p) { p.name = e.target.value; Store.updateProgram(p.id, { name: e.target.value }); }
  }
  if (e.target.classList.contains('code-box')) {
    const v = e.target.value.replace(/\D/g, '');
    e.target.value = v.slice(0, 1);
    if (v && e.target.dataset.i !== '5') { const next = $('.code-box[data-i="' + (Number(e.target.dataset.i) + 1) + '"]'); if (next) next.focus(); }
    if ($$('.code-box').every((b) => b.value)) $('#authVerify').focus();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.target.id === 'coachInput' && e.key === 'Enter') { const v = e.target.value; e.target.value = ''; coachSend(v); }
  if (e.target.classList.contains('code-box') && e.key === 'Backspace' && !e.target.value) {
    const prev = $('.code-box[data-i="' + (Number(e.target.dataset.i) - 1) + '"]'); if (prev) prev.focus();
  }
  if (e.key === 'Escape' && S.modal) closeModal();
});
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
$('#libChips').addEventListener('click', (e) => {
  const c = e.target.closest('.chip'); if (!c) return;
  $$('#libChips .chip').forEach((x) => x.classList.toggle('is-on', x === c));
  renderLibrary();
});
$$('.tab').forEach((b) => b.addEventListener('click', () => go(b.dataset.tab)));

function openWorkout(id) {
  const w = S.data.workouts.find((x) => x.id === id);
  if (!w) return;
  S.modal = { type: 'workout', id };
  $('#modal').innerHTML = `<div class="modal-card">
    <h3>${esc(sessionById(w.sessionId).ar)}</h3>
    <p class="modal-sub">${dstr(w.date)} · ${Math.round(w.durationSec / 60)} دقيقة · ${fmt(workoutVolume(w) / 1000)} طن</p>
    ${w.exercises.map((e) => `<div class="wrow"><b>${esc(ex(e.id).ar)}</b><span dir="ltr">${e.sets.map((s) => (s.w ? fmt(s.w) : '—') + '×' + s.r).join(' · ')}</span></div>`).join('')}
    <button class="btn btn-ghost btn-block mt8" data-close="1">تمام</button></div>`;
  $('#modal').className = 'modal open';
}

function addExItems(q) {
  const term = String(q || '').trim().toLowerCase();
  return window.EXERCISES.filter((e) => !term || e.ar.includes(term) || e.en.toLowerCase().includes(term))
    .map((e) => `<li><button class="lib-item" data-addex="${e.id}">
      <div class="ex-ico"><svg viewBox="0 0 24 24">${icon('dumbbell')}</svg></div>
      <div class="lib-main"><b>${esc(e.ar)}</b><span>${esc(e.m)} · ${esc(e.eq)}</span></div>
      <span class="lib-tag">${esc(e.m)}</span></button></li>`).join('');
}

/* ---------------- sync events ---------------- */
window.addEventListener('bf:sync', paintSync);
window.addEventListener('online', async () => {
  toast('رجعت الشبكة — بزامن');
  await Store.flush();
  paintSync();
});
window.addEventListener('offline', () => {
  toast('الشبكة قطعت — كل حاجة بتتحفظ على جهازك', 'warn');
  paintSync();
});

/* ---------------- boot ---------------- */
async function boot() {
  if (Store.currentUser()) { await loadUserData(); go('home'); Store.flush(); }
  else go('auth');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
boot();
