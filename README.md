> النسخة المنشورة على GitHub Pages: كل الملفات في جذر الريبو (بدون مجلدات) عشان ترفع بسهولة من المتصفح.

# باتشينو فيتنس — تطبيق تتبّع التمارين (نسخة 1.0.0)

تطبيق ويب (PWA) بالعربي، RTL، بهوية باتشينو فيتنس (أسود/برتقالي، خط Cairo).

## التشغيل

```bash
cd batshino-app
python3 -m http.server 8899
# افتح http://localhost:8899
```
> لازم سيرفر (مش `file://`) عشان الـ Service Worker يشتغل ويبقى قابل للتثبيت على الشاشة الرئيسية.

## الملفات

| الملف | إيه فيه |
|---|---|
| `index.html` | هيكل الشاشات (دخول، رئيسية، تمرينة، مكتبة، مدرب، تقدّم، برامج، إعدادات) |
| `style.css` | كل التصميم — التوكنز من موقع باتشينو الحالي |
| `config.js` | **المفاتيح والإعدادات في مكان واحد** (Gemini API) |
| `exercises.js` | مكتبة 47 تمرين (اسم عربي/إنجليزي، عضلة أساسية ومساعدة، أداة، ملاحظة أداء) |
| `program.js` | برنامج PPL/UL منقول حرفياً من `PPLUL.pdf` (Lyfta) |
| `coach.js` | المدرب الذكي: Gemini + وضع تجريبي + مولّد البرامج |
| `store.js` | **طبقة البيانات والحسابات كلها معزولة هنا** (local الآن / Supabase بعدين) |
| `app.js` | الشاشات والتفاعل |
| `manifest.webmanifest` + `sw.js` | PWA: تثبيت + عمل أوفلاين |

## الحساب (auth)

- دخول بإيميل + كود 6 أرقام، من غير باسورد. الكود صلاحيته 10 دقايق، و5 محاولات، والجلسة 30 يوم.
- **دلوقتي محلي:** مفيش سيرفر ميل، فالكود بيظهر في الشاشة في صندوق أصفر (وضع محلي) — البيانات محفوظة في `localStorage` تحت `bf:u:<email>`، وكل إيميل بيشوف بياناته هو بس.
- **ملاحظة أمان:** الوضع المحلي مش حماية حقيقية — أي حد على نفس الجهاز يقدر يقرا الـ localStorage. الحماية الحقيقية بتيجي مع Supabase.

### تشغيل Supabase (لما يوافق)

1. اعمل مشروع على supabase.com وفعّل **Email OTP** (Magic link/OTP).
2. في `store.js` غيّر `CONFIG.mode = 'supabase'` وحط `supabaseUrl` و`supabaseKey`.
3. الجداول المقترحة:

```sql
create table profiles (id uuid primary key references auth.users, email text, name text, created_at timestamptz default now());
create table workouts (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users not null,
  date timestamptz not null, session_id text, duration_sec int, payload jsonb not null);
create table programs (
  id text primary key, user_id uuid references auth.users not null,
  name text, source text, payload jsonb not null, updated_at timestamptz default now());
create table settings (user_id uuid primary key references auth.users, payload jsonb not null);
-- RLS على كل جدول: enable row level security + policy "own rows" using (auth.uid() = user_id)
```
4. الدوال المعلَّمة بـ `[supabase]` في `store.js` هي اللي بتتنفّذ بدل الـ localStorage.

## المدرب الذكي (Gemini)

- حط المفتاح في `config.js` → `gemini.apiKey` (من https://aistudio.google.com/apikey، الـ free tier كفاية).
- من غير مفتاح: الشاشة شغالة بوضع تجريبي، وفيه تنبيه واضح فوق الشات، والردود من قاعدة معرفة محلية بنفس منهجية البرنامج.
- القواعد المطبّقة على الـAI: الحجم والشدة والتكرار والراحة، مركب قبل عزل، التدرج، ومن غير أي نصايح طبية أو تشخيص إصابات (لو المستخدم اشتكى من ألم بيحوّله لطبيب).
- «ابني لي برنامج» بيسأل 4 أسئلة (الهدف، الأيام، الأدوات، المستوى) وبعدين يبني برنامج ويحفظه في «برامجي» قابل للتعديل.
- ⚠️ المفتاح في كود الواجهة بيبقى ظاهر لأي حد يفتح الملف. للإنتاج لازم يتحط على سيرفر (Supabase Edge Function أو Cloudflare Worker) والتطبيق يكلم السيرفر مش Google مباشرة.

## البرامج

- **PPL/UL** مستورد زي ما هو: 5 جلسات (Push/Pull/Leg/Upper/Lower) — المصدر مكتوب فيه 3 أيام/أسبوع، فالتطبيق مش بيفرض جدول أسبوعي، بيعرض الجلسات وتختار.
- أوزان البرنامج المستورد أوزان صاحب البرنامج مش توصيات؛ التطبيق بيفتح التمرينة بأوزانك إنت من سجلك، ولو مفيش سجل بتفتح فاضية.
- أي برنامج من المدرب الذكي أو تعديله بيتحفظ في «برامجي».

## اللي لسه ناقص

- إرسال كود حقيقي على الجيميل (محتاج Supabase).
- مزامنة بين الأجهزة (نفس السبب).
- مفتاح Gemini.
- تصدير/استيراد البرامج بين المستخدمين، وقياسات الجسم (وزن، دهون) في الإحصائيات.
