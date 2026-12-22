/* ⚙️ كل المفاتيح والإعدادات هنا — مكان واحد بس.
   عشان تشغّل المدرب الذكي بـ Gemini: حط المفتاح في gemini.apiKey
   (من https://aistudio.google.com/apikey — الـ free tier كفاية للبداية).
   لو المفتاح فاضي، الشاشة بتشتغل بوضع تجريبي وبتقول للمستخدم كده بوضوح. */
window.APP_CONFIG = {
  gemini: {
    apiKey: '',
    model: 'gemini-2.5-flash',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models'
  },
  app: { version: '1.0.0' }
};
