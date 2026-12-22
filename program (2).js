/* برنامج PPL/UL — منقول حرفياً من PPLUL.pdf (تصدير Lyfta) في نوتبوك المستخدم.
   t: 'w' = إحماء (Warm up) · 'n' = مجموعة عمل. الوزن بالكيلو، وnull = وزن الجسم.
   rest = الراحة المكتوبة في الملف (90 ثانية) على التمارين اللي ليها راحة محددة بس. */
window.PROGRAM = {
  id: 'pplul',
  name: 'PPL/UL',
  sourceName: 'Lyfta — PPLUL.pdf',
  sourceUrl: 'https://lyfta.app/cp/3gwt7',
  level: 'متوسط',
  lengthLabel: '6 شهور',
  goals: ['تضخيم', 'قوة'],
  sourceDays: 3,
  note: 'المصدر مكتوب فيه 3 أيام في الأسبوع، لكن فيه 5 جلسات مختلفة. التطبيق بيعرضهم 5 جلسات تختار منهم كل مرة، ومش بيفرض جدول أسبوعي.',
  loadNote: 'الأوزان دي أوزان صاحب البرنامج على Lyfta، مش توصيات ليك. عدّلها بأوزانك.',
  sessions: [
    { id: 'push', name: 'Push', ar: 'دفع — صدر وكتف وترايسبس', ex: [
      { id: 'db-incline-press',      sets: [{t:'w',w:5,r:6},{t:'w',w:7,r:4},{t:'n',w:10,r:10},{t:'n',w:10,r:10}] },
      { id: 'lever-seated-fly',      sets: [{t:'n',w:30,r:10},{t:'n',w:30,r:10}] },
      { id: 'lever-shoulder-press',  sets: [{t:'n',w:5,r:10}] },
      { id: 'seated-lateral-raise',  sets: [{t:'n',w:5,r:10},{t:'n',w:5,r:10},{t:'n',w:5,r:10}] },
      { id: 'oh-triceps-ext',        sets: [{t:'n',w:10,r:10},{t:'n',w:10,r:10}] },
      { id: 'triceps-pushdown',      sets: [{t:'n',w:20,r:10},{t:'n',w:20,r:10}] }
    ]},
    { id: 'pull', name: 'Pull', ar: 'سحب — ظهر وبايسبس', ex: [
      { id: 'lever-low-row',         sets: [{t:'w',w:7.5,r:6},{t:'w',w:10,r:4},{t:'n',w:12.5,r:10},{t:'n',w:12.5,r:10}] },
      { id: 'lat-pulldown-wide',     sets: [{t:'n',w:30,r:10},{t:'n',w:30,r:10}] },
      { id: 'cable-seated-row',      sets: [{t:'n',w:5,r:10},{t:'n',w:5,r:10}] },
      { id: 'reverse-fly-lever',     sets: [{t:'n',w:25,r:10},{t:'n',w:25,r:10}] },
      { id: 'db-incline-curl',       sets: [{t:'n',w:7.5,r:10},{t:'n',w:7.5,r:10}] },
      { id: 'db-preacher-curl',      sets: [{t:'n',w:5,r:10},{t:'n',w:5,r:10}] }
    ]},
    { id: 'leg', name: 'Leg', ar: 'أرجل — فخذ وسمانة وبطن', ex: [
      { id: 'leg-press-45',          sets: [{t:'w',w:null,r:6,rest:90},{t:'w',w:null,r:4,rest:90},{t:'n',w:15,r:10,rest:90},{t:'n',w:15,r:10,rest:90}] },
      { id: 'calf-press',            sets: [{t:'n',w:15,r:15},{t:'n',w:15,r:15}] },
      { id: 'leg-extension',         sets: [{t:'n',w:35,r:10,rest:90},{t:'n',w:35,r:10,rest:90}] },
      { id: 'lying-leg-curl',        sets: [{t:'n',w:15,r:12,rest:90},{t:'n',w:15,r:12,rest:90},{t:'n',w:15,r:12,rest:90}] },
      { id: 'hip-adduction',         sets: [{t:'n',w:15,r:15},{t:'n',w:15,r:15}] },
      { id: 'cable-crunch',          sets: [{t:'n',w:25,r:15},{t:'n',w:25,r:15}] }
    ]},
    { id: 'upper', name: 'Upper', ar: 'الجزء العلوي كامل', ex: [
      { id: 'lever-low-row',         sets: [{t:'w',w:7.5,r:6},{t:'w',w:10,r:4},{t:'n',w:12.5,r:10},{t:'n',w:12.5,r:10}] },
      { id: 'lat-pulldown-wide',     sets: [{t:'n',w:30,r:10},{t:'n',w:30,r:10}] },
      { id: 'lever-chest-press',     sets: [{t:'w',w:20,r:4},{t:'n',w:35,r:10},{t:'n',w:35,r:10}] },
      { id: 'lever-seated-fly',      sets: [{t:'n',w:30,r:10},{t:'n',w:30,r:10}] },
      { id: 'reverse-fly-lever',     sets: [{t:'n',w:25,r:10},{t:'n',w:25,r:10}] },
      { id: 'cable-one-arm-lateral', sets: [{t:'n',w:5,r:10},{t:'n',w:5,r:10},{t:'n',w:5,r:10}] },
      { id: 'triceps-pushdown',      sets: [{t:'n',w:20,r:10},{t:'n',w:20,r:10}] },
      { id: 'db-hammer-preacher',    sets: [{t:'n',w:5,r:10},{t:'n',w:5,r:10}] }
    ]},
    { id: 'lower', name: 'Lower', ar: 'الجزء السفلي كامل', ex: [
      { id: 'lying-leg-curl',        sets: [{t:'n',w:20,r:10,rest:90},{t:'n',w:20,r:10,rest:90},{t:'n',w:20,r:10,rest:90}] },
      { id: 'leg-extension',         sets: [{t:'n',w:35,r:10},{t:'n',w:35,r:10}] },
      { id: 'hyperextension-45',     sets: [{t:'n',w:null,r:8,rest:90},{t:'n',w:null,r:8,rest:90}] },
      { id: 'calf-press',            sets: [{t:'n',w:10,r:12,rest:90},{t:'n',w:10,r:12,rest:90}] },
      { id: 'cable-crunch',          sets: [{t:'n',w:25,r:15},{t:'n',w:35,r:15}] },
      { id: 'pallof-press',          sets: [{t:'n',w:10,r:10},{t:'n',w:10,r:10}] }
    ]}
  ]
};
