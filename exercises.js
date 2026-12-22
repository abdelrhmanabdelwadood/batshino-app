/* مكتبة التمارين — بيانات ثابتة (اسم، عضلة أساسية، مساعدة، أداة، ملاحظة أداء) */
window.EXERCISES = [
  // صدر
  {id:'db-incline-press', ar:'بنش مايل دمبل', en:'Dumbbell Incline Bench Press', m:'صدر', sec:'كتف أمامي · ترايسبس', eq:'دمبل', cue:'المرفقين على 45° مش مفرودين لبرّه، والنزول لحد ما تحس بشد في الصدر.'},
  {id:'lever-chest-press', ar:'بنش جهاز', en:'Lever Chest Press', m:'صدر', sec:'ترايسبس · كتف أمامي', eq:'جهاز', cue:'اضبط الكرسي بحيث المقابض في مستوى وسط الصدر.'},
  {id:'lever-seated-fly', ar:'تفتيح صدر جهاز', en:'Lever Seated Fly', m:'صدر', sec:'كتف أمامي', eq:'جهاز', cue:'لفّ الكوع شوية وثبّته، والحركة من الصدر مش من الكتف.'},
  {id:'db-flat-press', ar:'بنش مستوي دمبل', en:'Dumbbell Flat Bench Press', m:'صدر', sec:'ترايسبس · كتف أمامي', eq:'دمبل', cue:'لوح الكتف مسحوب لتحت ومثبّت على البنش طول الحركة.'},
  {id:'barbell-bench', ar:'بنش برس بار', en:'Barbell Bench Press', m:'صدر', sec:'ترايسبس · كتف أمامي', eq:'بار', cue:'قبضة أوسع من الكتف بشوية، والبار ينزل على خط الحلمة.'},
  {id:'cable-crossover', ar:'تفتيح كابل', en:'Cable Crossover', m:'صدر', sec:'كتف أمامي', eq:'كابل', cue:'ميل بسيط للأمام ولف في نهاية الحركة عشان تقفل الصدر.'},
  {id:'pushup', ar:'ضغط أرضي', en:'Push-up', m:'صدر', sec:'ترايسبس · بطن', eq:'وزن الجسم', cue:'الجسم خط واحد من الكتف للكعب، متسيبش الحوض ينزل.'},
  // ظهر
  {id:'lever-low-row', ar:'سحب أرضي جهاز', en:'Lever Low Row', m:'ظهر', sec:'بايسبس · كتف خلفي', eq:'جهاز', cue:'اسحب بالمرفق ناحية الوسط، والصدر مرفوع مش منحني.'},
  {id:'lat-pulldown-wide', ar:'سحب أمامي واسع', en:'Cable Wide-Grip Lat Pulldown', m:'ظهر', sec:'بايسبس', eq:'كابل', cue:'اسحب البار لأعلى الصدر، ومترجعش الكتف لفوق في الرجوع.'},
  {id:'cable-seated-row', ar:'سحب أرضي كابل', en:'Cable Straight Back Seated Row', m:'ظهر', sec:'بايسبس · كتف خلفي', eq:'كابل', cue:'الظهر مستقيم، الحركة من الكتف والمرفق مش من أسفل الظهر.'},
  {id:'pullup', ar:'عقلة', en:'Pull-up', m:'ظهر', sec:'بايسبس', eq:'وزن الجسم', cue:'لو مش قادر، استخدم مساعدة أو نزول بطيء 3 ثواني.'},
  {id:'db-one-arm-row', ar:'سحب دمبل بذراع واحدة', en:'Dumbbell One Arm Row', m:'ظهر', sec:'بايسبس', eq:'دمبل', cue:'الظهر موازي للأرض، واسحب الدمبل ناحية الحوض.'},
  {id:'barbell-row', ar:'سحب بار منحني', en:'Barbell Bent-over Row', m:'ظهر', sec:'بايسبس · كتف خلفي', eq:'بار', cue:'حافظ على تقويس طبيعي في الظهر، متحركش الجذع مع كل سحب.'},
  {id:'deadlift', ar:'رفعة ميتة', en:'Deadlift', m:'ظهر', sec:'فخذ خلفي · جلوت', eq:'بار', cue:'البار قريب من الساق، ادفع بالأرض واسحب الصدر لفوق.'},
  {id:'hyperextension-45', ar:'تمرين أسفل الظهر 45', en:'45 degree hyperextension', m:'ظهر', sec:'فخذ خلفي · جلوت', eq:'جهاز', cue:'الحركة من مفصل الحوض، ومتقوّسش زيادة في آخر الحركة.'},
  // أرجل
  {id:'leg-press-45', ar:'دفع أرجل 45', en:'Sled 45 degrees Leg Press', m:'أرجل', sec:'فخذ أمامي · جلوت', eq:'جهاز', cue:'متسيبش أسفل الظهر يتلزق في الكرسي وتلف لفوق.'},
  {id:'leg-extension', ar:'تمديد أرجل جهاز', en:'Lever Leg Extension', m:'أرجل', sec:'فخذ أمامي', eq:'جهاز', cue:'ثانية توقف فوق، والنزول بطيء.'},
  {id:'lying-leg-curl', ar:'ثني أرجل نائم', en:'Lever Lying Leg Curl', m:'أرجل', sec:'فخذ خلفي', eq:'جهاز', cue:'الحوض ملزوق في الجهاز، والحركة من الركبة بس.'},
  {id:'calf-press', ar:'سمانة على دفع الأرجل', en:'Sled Calf Press On Leg Press', m:'أرجل', sec:'سمانة', eq:'جهاز', cue:'مدى كامل: نزول لتحت الشد وطلوع على أطراف الصوابع.'},
  {id:'hip-adduction', ar:'ضم فخذين جهاز', en:'Lever Seated Hip Adduction', m:'أرجل', sec:'فخذ داخلي', eq:'جهاز', cue:'حركة هادية ومتحبسش نفسك، والرجوع متسيبوش يشد فجأة.'},
  {id:'squat-barbell', ar:'سكوات بار', en:'Barbell Back Squat', m:'أرجل', sec:'جلوت · فخذ خلفي', eq:'بار', cue:'الركبة في اتجاه الصوابع، والصدر مرفوع طول النزول.'},
  {id:'goblet-squat', ar:'سكوات دمبل', en:'Goblet Squat', m:'أرجل', sec:'جلوت', eq:'دمبل', cue:'الدمبل عند الصدر، وانزل لتحت بين الرجلين.'},
  {id:'bulgarian-split', ar:'سكوات بلغاري', en:'Bulgarian Split Squat', m:'أرجل', sec:'جلوت · فخذ أمامي', eq:'دمبل', cue:'القدم الخلفية على بنش، والوزن على الرجل الأمامية.'},
  {id:'rdl', ar:'رفعة رومانية', en:'Romanian Deadlift', m:'أرجل', sec:'فخذ خلفي · ظهر', eq:'بار', cue:'الركبة ثابتة شوية، والنزول لحد الشد في الفخذ الخلفي.'},
  {id:'hip-thrust', ar:'دفع الحوض', en:'Hip Thrust', m:'أرجل', sec:'جلوت', eq:'بار', cue:'الحوض لفوق لحد ما الجسم يبقى خط واحد، واقفل الجلوت ثانية.'},
  {id:'leg-press-single', ar:'دفع أرجل رجل واحدة', en:'Single Leg Press', m:'أرجل', sec:'فخذ أمامي · جلوت', eq:'جهاز', cue:'مناسب لو فيه فرق بين الرجلين — ابدأ بالرجل الأضعف.'},
  // كتف
  {id:'lever-shoulder-press', ar:'كتف أمامي جهاز', en:'Lever Seated Shoulder Press', m:'كتف', sec:'ترايسبس', eq:'جهاز', cue:'المقابض في مستوى الأذن، ومتنزلش لتحت أوي.'},
  {id:'seated-lateral-raise', ar:'رفرفة جانبي جالس', en:'Seated Lateral Raise', m:'كتف', sec:'كتف وسط', eq:'دمبل', cue:'الكوع أعلى شوية من الرسغ، والنزول بطيء.'},
  {id:'cable-one-arm-lateral', ar:'رفرفة جانبي كابل ذراع واحدة', en:'Cable One Arm Lateral Raise', m:'كتف', sec:'كتف وسط', eq:'كابل', cue:'الشد ثابت طول الحركة — مثالية للتوصيل العضلي.'},
  {id:'reverse-fly-lever', ar:'رفرفة خلفي جهاز', en:'Lever Seated Reverse Fly', m:'كتف', sec:'كتف خلفي · ظهر', eq:'جهاز', cue:'الصدر ملزوق في الوسادة، وافتح بالمرفق مش بالإيد.'},
  {id:'face-pull', ar:'فيس بول', en:'Face Pull', m:'كتف', sec:'كتف خلفي · ظهر', eq:'كابل', cue:'اسحب ناحية الوش وافتح الكوع لبرّه.'},
  {id:'ohp-barbell', ar:'كتف أمامي بار', en:'Overhead Press', m:'كتف', sec:'ترايسبس', eq:'بار', cue:'اقفل البطن، والبار يطلع في خط مستقيم فوق الراس.'},
  {id:'pallof-press', ar:'بالوف برست بالحبل', en:'Band horizontal Pallof Press', m:'كتف', sec:'بطن · جذع', eq:'حبل مقاومة', cue:'الجسم ثابت ومتلفّش — الحركة مقاومة دوران.'},
  // بايسبس
  {id:'db-incline-curl', ar:'بايسبس دمبل على مايل', en:'Dumbbell Incline Curl', m:'بايسبس', sec:'ساعد', eq:'دمبل', cue:'الكتف ثابت على البنش، ومتحركش المرفق للأمام.'},
  {id:'db-preacher-curl', ar:'بايسبس بريتشر', en:'Dumbbell Preacher Curl', m:'بايسبس', sec:'ساعد', eq:'دمبل', cue:'النزول بطيء 3 ثواني — أحسن جزء للتضخيم.'},
  {id:'db-hammer-preacher', ar:'بايسبس هامر ذراع واحدة', en:'Dumbbell One Arm Hammer Preacher Curl', m:'بايسبس', sec:'عضد · ساعد', eq:'دمبل', cue:'القبضة محايدة (زي الشاكوش) بتشتغل العضد.'},
  {id:'barbell-curl', ar:'بايسبس بار', en:'Barbell Curl', m:'بايسبس', sec:'ساعد', eq:'بار', cue:'المرفق جنبك ومتحركهوش للأمام مع الطلوع.'},
  {id:'cable-curl', ar:'بايسبس كابل', en:'Cable Curl', m:'بايسبس', sec:'ساعد', eq:'كابل', cue:'الشد ثابت، وده بيخلي العضلة تحت حمل طول الحركة.'},
  // ترايسبس
  {id:'oh-triceps-ext', ar:'ترايسبس خلف الرأس', en:'Overhead Triceps Extension', m:'ترايسبس', sec:'—', eq:'دمبل', cue:'المرفق ثابت جنب الراس، والحركة من الكوع بس.'},
  {id:'triceps-pushdown', ar:'ترايسبس كابل', en:'Triceps Pushdown', m:'ترايسبس', sec:'—', eq:'كابل', cue:'المرفق ملزوق في جنبك، وافرد لآخر مدى.'},
  {id:'cable-pushdown-rope', ar:'ترايسبس حبل', en:'Rope Pushdown', m:'ترايسبس', sec:'—', eq:'كابل', cue:'افتح الحبل لبرّه في آخر الحركة.'},
  {id:'dips', ar:'ديبس', en:'Dips', m:'ترايسبس', sec:'صدر · كتف أمامي', eq:'وزن الجسم', cue:'الجذع مائل بسيط للأمام، ومتنزلش لتحت أوي لو حسيت بألم في الكتف.'},
  {id:'skull-crusher', ar:'ترايسبس بار نائم', en:'Skull Crusher', m:'ترايسبس', sec:'—', eq:'بار', cue:'المرفق ثابت، والبار ينزل لحد الجبهة.'},
  // بطن
  {id:'cable-crunch', ar:'كرنش كابل واقف', en:'Cable Standing Crunch', m:'بطن', sec:'جذع', eq:'كابل', cue:'اقفل الضلوع ناحية الحوض، والحركة من البطن مش من الدراعين.'},
  {id:'plank', ar:'بلانك', en:'Plank', m:'بطن', sec:'جذع · كتف', eq:'وزن الجسم', cue:'اقفل الجلوت والبطن، ومتسيبش الحوض يطبق.'},
  {id:'hanging-leg-raise', ar:'رفع أرجل معلق', en:'Hanging Leg Raise', m:'بطن', sec:'جذع · قبضة', eq:'عقلة', cue:'ارفع الحوض في آخر الحركة عشان البطن السفلية.'},
  {id:'ab-wheel', ar:'عجلة البطن', en:'Ab Wheel Rollout', m:'بطن', sec:'جذع', eq:'أداة', cue:'متسيبش أسفل الظهر يتقوس — اطلع لآخر مدى تقدر تتحكم فيه.'}
];
