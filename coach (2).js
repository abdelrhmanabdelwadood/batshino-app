/* المدرب الذكي — Gemini (لو فيه مفتاح) أو وضع تجريبي محلي.
   قواعد المحتوى: نفس منهجية النوتبوك (حجم، شدة، تكرار، مركب قبل عزل، تدرج)
   ومفيش نصايح طبية أو تشخيص إصابات. */
window.Coach = (function () {
  const cfg = () => (window.APP_CONFIG && window.APP_CONFIG.gemini) || {};
  const available = () => !!(cfg().apiKey && cfg().apiKey.trim());

  const SYSTEM = `إنت «كابتن باتشينو»، مدرب لياقة مصري بتتكلم عربي مصري بسيط وودود مع شباب في الجيم.
قواعدك الصارمة:
1) كل نصيحة تدريب مبنية على منهجية علمية: الحجم (مجموعات × عدات × وزن)، الشدة (%1RM أو RPE)،
   مدى التكرارات المناسب للهدف، ترتيب التمارين (مركب قبل عزل، العضلات الكبيرة قبل الصغيرة)، والتدرج التدريجي.
2) أرقام مرجعية: تضخيم 6–12 عدة و3–6 مجموعات بشدة 75–85% وراحة 0–90 ثانية؛
   قوة 1–5 عدات و4–6 مجموعات بشدة 85–100% وراحة 2–5 دقائق؛ تحمل 12–20 عدة و1–3 مجموعات بشدة 50–70%.
3) متديش أي نصيحة طبية، ومتشخّصش إصابات، ولو حد اشتكى من ألم أو إصابة قوله يوقف التمرين اللي بيوجعه
   ويروح لطبيب أو أخصائي — من غير تشخيص.
4) متردّدش على أسئلة خارج التدريب والتغذية العامة، وقول إن ده مش تخصصك.
5) خلي الردود قصيرة (٣–٦ سطور)، بنقط عملية يقدر ينفذها النهارده، ومن غير حشو.`;

  /* ---------- Gemini ---------- */
  async function gemini(messages) {
    const c = cfg();
    const body = {
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.6, maxOutputTokens: 900 }
    };
    const url = c.endpoint + '/' + c.model + ':generateContent?key=' + encodeURIComponent(c.apiKey);
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('Gemini HTTP ' + res.status);
    const j = await res.json();
    const text = ((j.candidates || [])[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
    if (!text) throw new Error('رد فاضي من Gemini');
    return text;
  }

  /* ---------- وضع تجريبي (من غير مفتاح) ---------- */
  const KB = [
    { k: ['ألم', 'وجع', 'إصابة', 'اصابة', 'شد', 'كسر', 'مفصل'], a: 'أي ألم مش حاجة أتجاهلها. وقّف التمرين اللي بيوجعك، ومتشخّصش بنفسك — روح لطبيب أو أخصائي علاج طبيعي. أنا مش بدي تشخيص ولا بعلّج إصابات.' },
    { k: ['حجم', 'volume', 'مجموعات في الأسبوع', 'كام مجموعة'], a: 'الحجم = المجموعات × العدات × الوزن.\nللتضخيم: 10–20 مجموعة شغل لكل عضلة في الأسبوع، موزّعة على 2–3 جلسات.\nقلّ عن 10 = تحفيز قليل، وأكتر من 20 = تعب من غير فايدة زيادة.' },
    { k: ['شدة', 'intensity', '١rm', '1rm', 'نسبة'], a: 'الشدة بنسبة من أقصى وزنك (1RM):\n• تضخيم: 75–85%\n• قوة: 85–100%\n• تحمل: 50–70%\nلو مش عارف 1RM، استخدم RPE: خلي آخر عدة على 7–8 من 10 (يعني سايب 2–3 عدات في Tank).' },
    { k: ['تكرار', 'عدات', 'reps', 'كام عدة'], a: 'مدى العدات حسب الهدف:\n• تضخيم: 6–12 عدة × 3–6 مجموعات، راحة 0–90 ثانية\n• قوة: 1–5 عدات × 4–6 مجموعات، راحة 2–5 دقايق\n• تحمل: 12–20 عدة × 1–3 مجموعات، راحة أقل من 90 ثانية' },
    { k: ['راحة', 'rest', 'بين المجموعات'], a: 'الراحة بتفرق حسب الهدف: تضخيم 0–90 ثانية، قوة 2–5 دقايق (عشان الجهاز العصبي)، وتحمّل أقل من دقيقة. لو نفسك بيتقطع في السِت اللي بعده، زوّد الراحة شوية.' },
    { k: ['ترتيب', 'أول', 'قبل', 'order'], a: 'الترتيب الصح: المركب قبل العزل (سكوات/بنش/سحب قبل تفتيح ورفرفة)، والعضلات الكبيرة قبل الصغيرة، والحركات الانفجارية في الأول. السبب: أعلى تيقظ عصبي بيبقى في أول التمرينة.' },
    { k: ['تدرج', 'أزود', 'progression', 'أثقل'], a: 'التدرج: لو قدرت تعمل كل العدات المطلوبة بفورم كويس، زوّد 2.5 كجم في التمرين اللي بعده. لو مش قادر تكمّل العدات، ثبّت الوزن لحد ما توصلها. سجّل كل تمرينة عشان تعرف إنت فين.' },
    { k: ['تضخيم', 'عضل', 'أكبر', 'bulk'], a: 'للتضخيم: 10–20 مجموعة لكل عضلة أسبوعياً، 6–12 عدة بشدة 75–85%، راحة 0–90 ثانية، وبروتين 1.6–2.2 جم لكل كجم من وزنك. الزيادة الحقيقية بتيجي من التدرج مش من تغيير البرنامج كل أسبوع.' },
    { k: ['تنشيف', 'خسارة', 'دهون', 'cut', 'دايت'], a: 'للتنشيف: حافظ على الأوزان (عشان تحافظ على العضل) وقلّل السعرات تدريجياً، وزوّد الخطوات اليومية. متقللش الوزن في التمارين الأساسية عشان تحرق أكتر — ده بيخسّرك عضل.' }
  ];
  function demoReply(text) {
    const t = String(text || '');
    const hit = KB.find((x) => x.k.some((k) => t.includes(k)));
    if (hit) return hit.a;
    return 'أنا شغال دلوقتي في الوضع التجريبي (مفتاح Gemini لسه مش متضاف)، فإجاباتي محدودة.\nأقدر أساعدك في: الحجم، الشدة، العدات، الراحة، ترتيب التمارين، التدرج، أو أبني لك برنامج كامل — اكتب «ابني لي برنامج».';
  }

  /* ---------- برنامج من إجابات المستخدم ---------- */
  const COMPOUND = ['squat-barbell', 'barbell-bench', 'deadlift', 'barbell-row', 'ohp-barbell', 'lat-pulldown-wide', 'leg-press-45', 'pullup', 'rdl', 'lever-chest-press', 'lever-low-row', 'db-incline-press'];
  const PLAN = {
    'تضخيم': { sets: 4, reps: 10, rest: 90, label: 'تضخيم' },
    'قوة': { sets: 5, reps: 5, rest: 180, label: 'قوة' },
    'خسارة دهون': { sets: 3, reps: 14, rest: 60, label: 'خسارة دهون' }
  };
  const SPLITS = {
    2: [['صدر', 'ظهر', 'أرجل', 'بطن'], ['كتف', 'بايسبس', 'ترايسبس', 'أرجل']],
    3: [['صدر', 'ظهر', 'ترايسبس'], ['أرجل', 'بطن'], ['كتف', 'بايسبس', 'ظهر']],
    4: [['صدر', 'ظهر', 'كتف'], ['أرجل', 'بطن'], ['صدر', 'ظهر', 'بايسبس'], ['أرجل', 'كتف', 'ترايسبس']],
    5: [['صدر', 'كتف', 'ترايسبس'], ['ظهر', 'بايسبس'], ['أرجل', 'بطن'], ['صدر', 'ظهر', 'كتف'], ['أرجل', 'بايسبس', 'ترايسبس']],
    6: [['صدر', 'ترايسبس'], ['ظهر', 'بايسبس'], ['أرجل', 'بطن'], ['صدر', 'كتف'], ['ظهر', 'كتف خلفي'], ['أرجل', 'بطن']]
  };
  const NAMES = ['يوم 1', 'يوم 2', 'يوم 3', 'يوم 4', 'يوم 5', 'يوم 6'];

  function pool(equipment) {
    const all = window.EXERCISES;
    if (equipment === 'دمبل بس') return all.filter((e) => e.eq === 'دمبل' || e.eq === 'وزن الجسم');
    if (equipment === 'وزن الجسم') return all.filter((e) => e.eq === 'وزن الجسم');
    if (equipment === 'بيت وأدوات بسيطة') return all.filter((e) => ['دمبل', 'وزن الجسم', 'حبل مقاومة', 'أداة', 'بار'].includes(e.eq));
    return all;
  }
  function buildProgram(ans) {
    const goal = PLAN[ans.goal] || PLAN['تضخيم'];
    const days = Math.min(6, Math.max(2, Number(ans.days) || 3));
    const split = SPLITS[days] || SPLITS[3];
    const list = pool(ans.equipment);
    const byMuscle = (m) => list.filter((e) => e.m === m || e.sec.includes(m));
    const used = new Set();
    const pick = (m, wantCompound) => {
      const cand = byMuscle(m).filter((e) => !used.has(e.id));
      const comp = cand.filter((e) => COMPOUND.includes(e.id));
      const chosen = (wantCompound && comp[0]) || cand[0] || comp[0];
      if (chosen) used.add(chosen.id);
      return chosen;
    };
    const sessions = split.map((groups, i) => {
      const exs = [];
      groups.forEach((g, gi) => {
        const e1 = pick(g, true);
        if (e1) exs.push(e1);
        if (gi < 2) { const e2 = pick(g, false); if (e2 && e2.id !== (e1 && e1.id)) exs.push(e2); }
      });
      // ضمان 5–6 تمارين للجلسة
      let guard = 0;
      while (exs.length < 5 && guard++ < 20) {
        const g = groups[guard % groups.length];
        const extra = pick(g, false);
        if (extra) exs.push(extra); else break;
      }
      return {
        id: 's' + (i + 1), name: 'Day ' + (i + 1), ar: NAMES[i] + ' — ' + groups.slice(0, 3).join(' و'),
        ex: exs.slice(0, 6).map((e) => ({
          id: e.id,
          sets: Array.from({ length: goal.sets }, () => ({ t: 'n', w: null, r: goal.reps, rest: goal.rest }))
        }))
      };
    });
    return {
      id: 'ai-' + Date.now().toString(36),
      name: 'برنامج ' + goal.label + ' — ' + days + ' أيام',
      source: 'ai',
      note: `مبني على: هدف ${goal.label} · ${days} أيام/أسبوع · أدوات: ${ans.equipment} · مستوى ${ans.level}. ` +
            `المجموعات ${goal.sets} × ${goal.reps} عدة، راحة ${goal.rest} ثانية، مركب قبل عزل.`,
      progression: 'التدرج: لو قدرت تعمل كل العدات بفورم كويس، زوّد 2.5 كجم في التمرين اللي بعده. لو مش قادر، ثبّت الوزن لحد ما توصّل العدات.',
      sessions
    };
  }

  async function buildProgramAI(ans) {
    const c = cfg();
    const prompt = `ابني برنامج تدريب بالعربي بالمعلومات دي: الهدف ${ans.goal}، عدد الأيام ${ans.days}، الأدوات ${ans.equipment}، المستوى ${ans.level}.
رجّع JSON فقط بالشكل ده (من غير أي كلام تاني):
{"name":"اسم البرنامج","note":"سطر وصف","progression":"سطر التدرج","sessions":[{"name":"Day 1","ar":"يوم 1 — صدر وظهر","ex":[{"id":"exercise-id","sets":[{"t":"n","w":null,"r":10,"rest":90}]}]}]}
استخدم IDs من القائمة دي بس: ${window.EXERCISES.map((e) => e.id).join(', ')}.
القواعد: مركب قبل عزل، 5–6 تمارين للجلسة، المجموعات والعدات والراحة حسب الهدف، ومن غير أي نصايح طبية.`;
    const text = await gemini([{ role: 'user', text: prompt }]);
    const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
    const p = JSON.parse(json);
    const valid = new Set(window.EXERCISES.map((e) => e.id));
    p.id = 'ai-' + Date.now().toString(36);
    p.source = 'ai';
    p.sessions = (p.sessions || []).map((s, i) => ({
      id: 's' + (i + 1), name: s.name || 'Day ' + (i + 1), ar: s.ar || s.name || 'يوم ' + (i + 1),
      ex: (s.ex || []).filter((e) => valid.has(e.id)).map((e) => ({
        id: e.id,
        sets: (e.sets || [{ t: 'n', w: null, r: 10, rest: 90 }]).map((x) => ({ t: x.t === 'w' ? 'w' : 'n', w: null, r: Number(x.r) || 10, rest: Number(x.rest) || 90 }))
      }))
    })).filter((s) => s.ex.length);
    if (!p.sessions.length) throw new Error('برنامج فاضي من Gemini');
    return p;
  }

  async function reply(history, text) {
    if (available()) {
      try {
        const out = await gemini(history.concat([{ role: 'user', text }]));
        return { text: out, source: 'gemini' };
      } catch (e) {
        return { text: demoReply(text) + '\n\n(مشكلة في الاتصال بـ Gemini: ' + e.message + ' — جاوبت من الوضع التجريبي.)', source: 'demo', error: e.message };
      }
    }
    return { text: demoReply(text), source: 'demo' };
  }

  return { available, reply, buildProgram, buildProgramAI, SYSTEM };
})();
