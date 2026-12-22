/* ============================================================
   Store — طبقة البيانات والحسابات (كل حاجة معزولة هنا)
   الوضع الحالي: local (localStorage على الجهاز) — شغّال من غير سيرفر.
   للتحويل لـ Supabase: عدّل CONFIG + الدوال المعلَّمة بـ [supabase]
   من غير ما تلمس أي شاشة في app.js. الـ schema موجود في README.md
   ============================================================ */
window.Store = (function () {
  const CONFIG = {
    mode: 'local',          // 'local' | 'supabase'
    supabaseUrl: '',
    supabaseKey: '',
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

  /* ---------------- auth ---------------- */
  async function requestCode(emailRaw) {
    const email = norm(emailRaw);
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return { ok: false, error: 'اكتب إيميل صحيح.' };
    const code = String(Math.floor(100000 + Math.random() * 900000));
    write(K.code, { email, hash: hash(code), exp: Date.now() + CONFIG.codeTTL * 1000, tries: 0 });
    if (CONFIG.mode === 'supabase') {
      // [supabase] await client.auth.signInWithOtp({ email }) — الكود بيوصل بالميل
      return { ok: true };
    }
    // وضع محلي: مفيش سيرفر ميل، فالكود بيظهر في الشاشة (devCode) وبيتبعتش لأي مكان
    return { ok: true, devCode: code };
  }

  async function verifyCode(emailRaw, codeRaw) {
    const email = norm(emailRaw), code = String(codeRaw || '').trim();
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

  /* ---------------- helpers ---------------- */
  const uid = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  async function addWorkout(w) {
    return patch((d) => { d.workouts.unshift(Object.assign({ id: uid() }, w)); return d; });
  }
  async function deleteWorkout(id) {
    return patch((d) => { d.workouts = d.workouts.filter((x) => x.id !== id); return d; });
  }
  async function saveDraft(draft) { return patch((d) => { d.draft = draft; return d; }); }
  async function clearDraft() { return patch((d) => { d.draft = null; return d; }); }
  async function saveSettings(s) { return patch((d) => { d.settings = Object.assign(d.settings, s); return d; }); }
  async function saveProgram(p) { return patch((d) => { Object.assign(d, p); return d; }); }
  async function setLoad(exId, kg) { return patch((d) => { d.loads[exId] = kg; return d; }); }
  async function addProgram(prog) { return patch((d) => { d.programs.push(prog); return d; }); }
  async function updateProgram(id, next) { return patch((d) => { d.programs = d.programs.map((p) => p.id === id ? Object.assign({}, p, next) : p); return d; }); }
  async function deleteProgram(id) { return patch((d) => { d.programs = d.programs.filter((p) => p.id !== id); if (d.activeProgramId === id) d.activeProgramId = 'pplul'; return d; }); }
  async function setActiveProgram(id) { return patch((d) => { d.activeProgramId = id; d.rotation = 0; return d; }); }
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
    exportJSON, wipeUser
  };
})();
