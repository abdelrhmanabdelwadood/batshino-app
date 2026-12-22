/* ⚙️ كل المفاتيح والإعدادات هنا — مكان واحد بس.
   عشان تشغّل المدرب الذكي بـ Gemini: حط المفتاح في gemini.apiKey
   (من https://aistudio.google.com/apikey — الـ free tier كفاية للبداية).
   لو المفتاح فاضي، الشاشة بتشتغل بوضع تجريبي وبتقول للمستخدم كده بوضوح. */
window.APP_CONFIG = {
  gemini: {
    apiKey: '',
    model: 'gemini-flash-lite-latest',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models'
  },
  supabase: {
    url: 'https://knijbbgcwducvrerdtjb.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtuaWpiYmdjd2R1Y3ZyZXJkdGpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5NTI3NzgsImV4cCI6MjExMzUyODc3OH0.vyjmGAg407hGYf50Fk78bCRpUBwuRB_SELd7TCMqXT8'
  },
  app: { version: '1.2.0' }
};
