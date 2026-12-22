/* جداول جاهزة — مبنية على منهجية المصادر (حجم/شدة/تكرار/راحة، مركب قبل عزل).
   الأرقام: مبتدئ 3 مجموعات × 10 عدات / راحة 90ث · متوسط 4 × 8–10 / 90ث
   متقدم 4–5 × 5–8 / راحة 120–150ث (شدة أعلى، حجم أقل). */
(function () {
  const COMPOUND = ['squat-barbell','barbell-bench','deadlift','barbell-row','ohp-barbell','lat-pulldown-wide','leg-press-45','pullup','rdl','lever-chest-press','lever-low-row','db-incline-press','goblet-squat','hip-thrust'];
  const GROUPS = {
    full: [['أرجل','صدر','ظهر','كتف','بطن'],['أرجل','ظهر','صدر','بايسبس','ترايسبس'],['أرجل','صدر','ظهر','كتف','بطن']],
    upper: [['صدر','ظهر','كتف','ترايسبس'],['ظهر','صدر','بايسبس','كتف']],
    lower: [['أرجل','بطن'],['أرجل','بطن']],
    push: [['صدر','كتف','ترايسبس'],['صدر','كتف','ترايسبس']],
    pull: [['ظهر','بايسبس'],['ظهر','بايسبس']],
    legs: [['أرجل','بطن'],['أرجل','بطن']]
  };
  const LEVELS = {
    'مبتدئ':  { sets: 3, reps: '10', rest: 90,  per: 5 },
    'متوسط':  { sets: 4, reps: '8–10', rest: 90,  per: 6 },
    'متقدم':  { sets: 4, reps: '5–8',  rest: 120, per: 6 }
  };
  const SPLITS = {
    3: { name: 'كامل الجسم', key: 'full',  sessions: ['كامل الجسم A', 'كامل الجسم B', 'كامل الجسم C'] },
    4: { name: 'Upper / Lower', key: 'upper', sessions: ['Upper A', 'Lower A', 'Upper B', 'Lower B'] },
    5: { name: 'PPL', key: 'push', sessions: ['Push', 'Pull', 'Leg', 'Upper', 'Lower'] }
  };

  function build() {
    const out = [];
    ['مبتدئ', 'متوسط', 'متقدم'].forEach((level) => {
      [3, 4, 5].forEach((days) => {
        const L = LEVELS[level], S = SPLITS[days];
        const used = new Set();
        const pick = (muscle) => {
          const pool = window.EXERCISES.filter((e) => (e.m === muscle || e.sec.includes(muscle)) && !used.has(e.id));
          const comp = pool.filter((e) => COMPOUND.includes(e.id));
          const chosen = comp[0] || pool[0];
          if (chosen) used.add(chosen.id);
          return chosen;
        };
        const sessions = S.sessions.map((label, i) => {
          let groups;
          if (days === 4) groups = i % 2 === 0 ? GROUPS.upper[i % 2] : GROUPS.lower[i % 2];
          else if (days === 5) groups = GROUPS[['push', 'pull', 'legs', 'upper', 'lower'][i]][0];
          else groups = GROUPS.full[i % 3];
          const ex = [];
          groups.forEach((g) => { const e = pick(g); if (e) ex.push(e); });
          let guard = 0;
          while (ex.length < L.per && guard++ < 12) { const g = groups[guard % groups.length]; const e = pick(g); if (e) ex.push(e); else break; }
          return {
            id: 's' + (i + 1), name: label, ar: label + ' — ' + groups.slice(0, 3).join(' و'),
            ex: ex.slice(0, L.per).map((e) => ({
              id: e.id,
              sets: Array.from({ length: L.sets }, () => ({ t: 'n', w: null, r: parseInt(L.reps, 10) || 10, rest: L.rest, repsLabel: L.reps }))
            }))
          };
        });
        const who = {
          'مبتدئ': 'مناسب لأول 3–6 شهور تمرين: حجم أقل وتركيز على الفورم.',
          'متوسط': 'للي بيتدرب بانتظام سنة+ وعايز يزوّد الحجم بشوية.',
          'متقدم': 'للي مستواه عالي: شدة أعلى وعدات أقل وراحة أطول.'
        }[level];
        out.push({
          id: 'ready-' + ({ 'مبتدئ': 'beginner', 'متوسط': 'intermediate', 'متقدم': 'advanced' }[level]) + '-' + days,
          name: 'جاهز · ' + S.name + ' · ' + days + ' أيام',
          level, days, split: S.name,
          who: who + (days === 5 && level === 'مبتدئ' ? ' (الأفضل للمبتدئ 3 أيام — الـ5 أيام اختيارية لو وقتك يسمح)' : ''),
          note: `${L.sets} مجموعات × ${L.reps} عدة · راحة ${L.rest} ثانية · مركب قبل عزل`,
          sessions
        });
      });
    });
    return out;
  }
  window.READY = build();
})();
