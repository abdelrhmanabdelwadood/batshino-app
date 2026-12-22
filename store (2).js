/* ============================================================
   Store — طبقة البيانات والحسابات (كل حاجة معزولة هنا)
   الوضع الحالي: local (localStorage على الجهاز) — شغّال من غير سيرفر.
   للتحويل لـ Supabase: عدّل CONFIG + الدوال المعلَّمة بـ [supabase]
   من غير ما تلمس أي شاشة في app.js. الـ schema موجود في README.md
   ============================================================ */
window.Store = (function () {
  const CONFIG = {
    mode: 'supabase',       // 'local' | 'mock' | 'supabase'
    supabaseUrl: (window.APP_CONFIG && window.APP_CONFIG.supabase && window.APP_CONFIG.supabase.url) || '',
    supabaseKey: (window.APP_CONFIG && window.APP_CONFIG.supabase && window.APP_CONFIG.supabase.anonKey) || '',
    sync: { auto: true },   // مزامنة أوتوماتيك لما الشبكة ترجع
    codeTTL: 10 * 60,       // صلاحية كود الدخول (ثواني)
    sessionTTL: 30 * 86400, // مدة الدخول (ثواني)
    maxTries: 5
  };

  const K = {
    code: 'bf:auth:code',
    session: 'bf:auth:session',
    user: (email) => 'bf:u:' + email
  };
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const del = (k) => localStorage.removeItem(k);
  const norm = (e) => String(e || '').trim().toLowerCase();

  // هاش بسيط للكود — مش تشفير قوي، الهدف إن الكود ميتخزنش نص صريح على الجهاز
  function hash(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return 'h' + (h >>> 0).toString(36);
  }
  const emptyUser = () => ({
    settings: { name: '', rest: 90, unit: 'kg' },
    workouts: [],
    draft: null,
    programs: [],            // برامج المستخدم (من المدرب الذكي أو المبنية يدوي)
    activeProgramId: 'pplul',
    rotation: 0,
    loads: {},
    coach: []                // آخر رسايل المدرب الذكي
  });

  /* ---------------- supabase REST (من غير SDK) ---------------- */
  function sbSession() { return read('bf:sb:session', null); }
  function sbSetSession(sess) { if (sess) write('bf:sb:session', sess); else del('bf:sb:session'); }
  async function sb(path, opts) {
    const o = opts || {};
    const sess = sbSession();
    const headers = Object.assign({
      apikey: CONFIG.supabaseKey,
      Authorization: 'Bearer ' + ((sess && sess.access_token) || CONFIG.supabaseKey),
      'Content-Type': 'application/json'
    }, o.headers || {});
    const res = await fetch(CONFIG.supabaseUrl + path, { method: o.method || 'GET', headers, body: o.body ? JSON.stringify(o.body) : undefined });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      const msg = (data && (data.msg || data.message || data.error_description || data.error)) || ('HTTP ' + res.status);
      throw new Error(msg);
    }
    return data;
  }
  const sbConfigured = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseKey);
  const remoteReady = () => CONFIG.mode === 'supabase' && sbConfigured();

  /* ---------------- auth ---------------- */
  async function requestCode(emailRaw) {
    const email = norm(emailRaw);
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return { ok: false, error: 'اكتب إيميل صحيح.' };
    if (remoteReady()) {
      try {
        await sb('/auth/v1/otp', { method: 'POST', body: { email, create_user: true } });
        del(K.code);
        return { ok: true, remote: true };
      } catch (e) {
        // السيرفر مش متاح (أو SMTP لسه مش متظبط): بنكمل بالوضع المحلي وبنقول للمستخدم
        CONFIG._fallbackReason = e.message;
      }
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    write(K.code, { email, hash: hash(code), exp: Date.now() + CONFIG.codeTTL * 1000, tries: 0 });
    return { ok: true, devCode: code, fallback: CONFIG._fallbackReason || null };
  }

  async function verifyCode(emailRaw, codeRaw) {
    const email = norm(emailRaw), code = String(codeRaw || '').trim();
    if (remoteReady() && !read(K.code, null)) {
      try {
        const sess = await sb('/auth/v1/verify', { method: 'POST', body: { email, token: code, type: 'email' } });
        if (!sess || !sess.access_token) throw new Error('رد غير متوقع');
        sbSetSession(sess);
        if (!read(K.user(email), null)) write(K.user(email), emptyUser());
        return { ok: true, user: { email }, remote: true };
      } catch (e) {
        return { ok: false, error: 'الكود غلط أو انتهت صلاحيته (' + e.message + ')' };
      }
    }
    const rec = read(K.code, null);
    if (!rec || rec.email !== email) return { ok: false, error: 'اطلب كود جديد.' };
    if (Date.now() > rec.exp) { del(K.code); return { ok: false, error: 'الكود انتهت صلاحيته. اطلب كود جديد.' }; }
    if (rec.tries >= CONFIG.maxTries) { del(K.code); return { ok: false, error: 'عدد المحاولات خلص. اطلب كود جديد.' }; }
    if (hash(code) !== rec.hash) {
      rec.tries += 1; write(K.code, rec);
      return { ok: false, error: 'الكود غلط. باقي ' + (CONFIG.maxTries - rec.tries) + ' محاولة.' };
    }
    del(K.code);
    write(K.session, { email, exp: Date.now() + CONFIG.sessionTTL * 1000 });
    if (!read(K.user(email), null)) write(K.user(email), emptyUser());
    return { ok: true, user: { email } };
  }

  function currentUser() {
    const s = read(K.session, null);
    if (!s) return null;
    if (Date.now() > s.exp) { del(K.session); return null; }
    return { email: s.email };
  }
  function signOut() { del(K.session); }

  /* ---------------- data ---------------- */
  let cache = null, cacheEmail = null;
  async function getData() {
    const u = currentUser();
    if (!u) return null;
    if (cache && cacheEmail === u.email) return cache;
    const raw = read(K.user(u.email), null) || emptyUser();
    cache = Object.assign(emptyUser(), raw);
    cacheEmail = u.email;
    return cache;
  }
  async function saveData(next) {
    const u = currentUser();
    if (!u) throw new Error('مفيش مستخدم مسجّل');
    cache = next; cacheEmail = u.email;
    write(K.user(u.email), next);
    return next;
  }
  async function patch(fn) {
    const d = await getData();
    const next = fn(JSON.parse(JSON.stringify(d)));
    return saveData(next);
  }
  function resetCache() { cache = null; cacheEmail = null; }

  /* ---------------- sync: offline-first ----------------
     كل كتابة بتتحفظ محليًا الأول، وبعدين بتتحط في طابور (outbox).
     الطابور بيتفضّى لما الشبكة تكون موجودة، ولو فشل بيفضل زي ما هو ويحاول تاني.
     الشاشات بتقرأ من الكاش المحلي دايمًا، فمفيش شاشة بتقع لو النت قطع. */
  const REMOTES = {
    local: { async apply() { return { ok: true }; }, async pull() { return null; } },
    mock: {  // للاختبار بس: بيحاكي سيرفر ببطء وبيفشل لو مفيش نت
      async apply() { await new Promise((r) => setTimeout(r, 120)); if (!navigator.onLine) throw new Error('offline'); return { ok: true }; },
      async pull() { return null; }
    },
    supabase: {
      async apply(op) {
        const u = currentUser();
        if (!u) throw new Error('مفيش مستخدم');
        if (op.type === 'workout.upsert') {
          await sb('/rest/v1/workouts?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
            body: [{ id: op.payload.id, date: op.payload.date, session_id: op.payload.sessionId, duration_sec: op.payload.durationSec, payload: op.payload }] });
        } else if (op.type === 'workout.delete') {
          await sb('/rest/v1/workouts?id=eq.' + encodeURIComponent(op.payload.id), { method: 'DELETE' });
        } else if (op.type === 'program.upsert') {
          await sb('/rest/v1/programs?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
            body: [{ id: op.payload.id, name: op.payload.name, source: op.payload.source || 'user', payload: op.payload }] });
        } else if (op.type === 'program.delete') {
          await sb('/rest/v1/programs?id=eq.' + encodeURIComponent(op.payload.id), { method: 'DELETE' });
        } else if (op.type === 'settings.upsert') {
          await sb('/rest/v1/profiles?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
            body: [{ settings: op.payload }] });
        } else if (op.type === 'coach.assign') {
          await sb('/rest/v1/coach_clients', { method: 'POST', body: [{ client_email: op.payload.clientEmail, program_id: op.payload.programId, program: op.payload.program }] });
        }
        return { ok: true };
      },
      async pull() { return pullRemote(); }
    }
  };
  const opsKey = (email) => 'bf:ops:' + email;
  const lastKey = (email) => 'bf:lastsync:' + email;
  function queue(email) { return read(opsKey(email), []); }
  function setQueue(email, list) { write(opsKey(email), list); }
  let flushing = false;

  function syncState() {
    const u = currentUser();
    const pending = u ? queue(u.email).length : 0;
    const last = u ? read(lastKey(u.email), null) : null;
    return { mode: CONFIG.mode, pending, lastSync: last && last.at, online: navigator.onLine, flushing };
  }
  function emitSync() {
    try { window.dispatchEvent(new CustomEvent('bf:sync', { detail: syncState() })); } catch (e) {}
  }
  function enqueue(op) {
    if (CONFIG.mode === 'local') return;   // مفيش سيرفر = مفيش طابور
    const u = currentUser();
    if (!u) return;
    const q = queue(u.email);
    q.push(Object.assign({ id: 'op' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: Date.now() }, op));
    setQueue(u.email, q);
    emitSync();
  }
  async function flush() {
    const u = currentUser();
    if (!u || flushing) return syncState();
    if (CONFIG.mode === 'local') { setQueue(u.email, []); return syncState(); }
    const remote = REMOTES[CONFIG.mode] || REMOTES.local;
    flushing = true; emitSync();
    let q = queue(u.email);
    try {
      while (q.length) {
        await remote.apply(q[0]);
        q = q.slice(1);
        setQueue(u.email, q);
        emitSync();
      }
      write(lastKey(u.email), { at: Date.now() });
    } catch (e) {
      // الشبكة قطعت أو السيرفر رفض: الطابور بيفضل محفوظ وبنحاول تاني بعدين
    }
    flushing = false; emitSync();
    return syncState();
  }

  /* ---------------- pull من السيرفر ---------------- */
  async function pullRemote() {
    if (!remoteReady() || !sbSession()) return null;
    const u = currentUser(); if (!u) return null;
    try {
      const [workouts, programs, profiles, assigned] = await Promise.all([
        sb('/rest/v1/workouts?select=payload'),
        sb('/rest/v1/programs?select=payload'),
        sb('/rest/v1/profiles?select=settings,name'),
        sb('/rest/v1/coach_clients?select=program,program_id&client_email=eq.' + encodeURIComponent(u.email))
      ]);
      const local = read(K.user(u.email), emptyUser());
      const byId = new Map(local.workouts.map((w) => [w.id, w]));
      (workouts || []).forEach((r) => { if (r.payload && r.payload.id) byId.set(r.payload.id, r.payload); });
      local.workouts = Array.from(byId.values()).sort((a, b) => new Date(b.date) - new Date(a.date));
      const pById = new Map((local.programs || []).map((p) => [p.id, p]));
      (programs || []).forEach((r) => { if (r.payload && r.payload.id) pById.set(r.payload.id, r.payload); });
      (assigned || []).forEach((r) => { if (r.program && r.program.id) pById.set(r.program.id, Object.assign({ source: 'coach' }, r.program)); });
      local.programs = Array.from(pById.values());
      if (profiles && profiles[0] && profiles[0].settings) local.settings = Object.assign(local.settings, profiles[0].settings);
      write(K.user(u.email), local);
      resetCache();
      emitSync();
      return local;
    } catch (e) { return null; }
  }

  /* ---------------- coach ↔ client (محلي + جاهز للسيرفر) ---------------- */
  const ASSIGN_KEY = 'bf:assign';
  function assignments() { return read(ASSIGN_KEY, []); }
  function assignmentsFor(email) { return assignments().filter((a) => a.clientEmail === norm(email)); }
  async function assignProgram(clientEmail, program) {
    const u = currentUser();
    const list = assignments();
    list.push({ id: 'as' + Date.now().toString(36), coachEmail: u.email, clientEmail: norm(clientEmail), program, at: new Date().toISOString() });
    write(ASSIGN_KEY, list);
    enqueue({ type: 'coach.assign', payload: { clientEmail: norm(clientEmail), programId: program.id, program } });
    emitSync();
    return list;
  }
  async function removeAssignment(id) {
    write(ASSIGN_KEY, assignments().filter((a) => a.id !== id));
    emitSync();
  }
  function clientsOf(coachEmail) {
    const map = new Map();
    assignments().filter((a) => a.coachEmail === coachEmail).forEach((a) => {
      const c = map.get(a.clientEmail) || { email: a.clientEmail, programs: [] };
      c.programs.push(a);
      map.set(a.clientEmail, c);
    });
    return Array.from(map.values());
  }
  function clientData(email) { return read(K.user(norm(email)), null); }
  async function importAssignments() {
    const u = currentUser(); if (!u) return 0;
    const mine = assignmentsFor(u.email);
    if (!mine.length) return 0;
    const d = read(K.user(u.email), emptyUser());
    let n = 0;
    mine.forEach((a) => {
      if (!d.programs.some((p) => p.id === a.program.id)) { d.programs.push(Object.assign({ source: 'coach' }, a.program)); n++; }
    });
    if (n) { write(K.user(u.email), d); resetCache(); }
    return n;
  }

  /* ---------------- helpers ---------------- */
  const uid = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  async function addWorkout(w) {
    const out = await patch((d) => { d.workouts.unshift(Object.assign({ id: uid() }, w)); return d; });
    enqueue({ type: 'workout.upsert', payload: out.workouts[0] });
    return out;
  }
  async function deleteWorkout(id) {
    const out = await patch((d) => { d.workouts = d.workouts.filter((x) => x.id !== id); return d; });
    enqueue({ type: 'workout.delete', payload: { id } });
    return out;
  }
  async function saveDraft(draft) { return patch((d) => { d.draft = draft; return d; }); }
  async function clearDraft() { return patch((d) => { d.draft = null; return d; }); }
  async function saveSettings(s) { const out = await patch((d) => { d.settings = Object.assign(d.settings, s); return d; }); enqueue({ type: 'settings.upsert', payload: out.settings }); return out; }
  async function saveProgram(p) { return patch((d) => { Object.assign(d, p); return d; }); }
  async function setLoad(exId, kg) { return patch((d) => { d.loads[exId] = kg; return d; }); }
  async function addProgram(prog) { const out = await patch((d) => { d.programs.push(prog); return d; }); enqueue({ type: 'program.upsert', payload: prog }); return out; }
  async function updateProgram(id, next) { const out = await patch((d) => { d.programs = d.programs.map((p) => p.id === id ? Object.assign({}, p, next) : p); return d; }); enqueue({ type: 'program.upsert', payload: out.programs.find((p) => p.id === id) }); return out; }
  async function deleteProgram(id) { const out = await patch((d) => { d.programs = d.programs.filter((p) => p.id !== id); if (d.activeProgramId === id) d.activeProgramId = 'pplul'; return d; }); enqueue({ type: 'program.delete', payload: { id } }); return out; }
  async function setActiveProgram(id) { const out = await patch((d) => { d.activeProgramId = id; d.rotation = 0; return d; }); enqueue({ type: 'program.active', payload: { id } }); return out; }
  async function saveCoach(msgs) { return patch((d) => { d.coach = msgs.slice(-40); return d; }); }

  function exportJSON() {
    const u = currentUser();
    return JSON.stringify({ app: 'batshino-fitness', version: 1, email: u && u.email, data: read(K.user(u.email), emptyUser()) }, null, 2);
  }
  function wipeUser() {
    const u = currentUser();
    if (u) del(K.user(u.email));
    resetCache();
  }

  return {
    CONFIG, requestCode, verifyCode, currentUser, signOut,
    getData, saveData, patch, resetCache,
    addWorkout, deleteWorkout, saveDraft, clearDraft, saveSettings, saveProgram, setLoad,
    addProgram, updateProgram, deleteProgram, setActiveProgram, saveCoach,
    syncState, flush, enqueue, pullRemote, sbConfigured, remoteReady,
    assignments, assignmentsFor, assignProgram, removeAssignment, clientsOf, clientData, importAssignments,
    exportJSON, wipeUser
  };
})();
