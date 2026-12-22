// إعدادات الموقع - عدّل هنا فقط / Impostazioni del sito: modifica solo qui
window.QUIZ_CONFIG = {
  titleAr: "مسابقة جمعية السلام ميزاغو",        // TODO: عدّل العنوان / modifica il titolo
  titleIt: "Gara dell'Associazione Assalam Mezzago", // TODO
  subtitleAr: "قسم الكبار",
  subtitleIt: "Categoria Adulti",
  taglineAr: "اختبر معلوماتك الإسلامية بطريقة ممتعة وتفاعلية",
  taglineIt: "Metti alla prova le tue conoscenze islamiche!",
  timerSeconds: 30,        // مدة المؤقت لكل سؤال (اختياري للمشارك)
  shuffleOptions: false,   // true = خلط ترتيب الخيارات عند العرض فقط
  categories: [
    { id: "sira",    ar: "السيرة النبوية والصحابة", it: "Biografia Profetica e Compagni", icon: "🕌" },
    { id: "anbiya",  ar: "الأنبياء والملائكة",      it: "Profeti e Angeli",               icon: "✨" },
    { id: "quran",   ar: "علوم القرآن والتجويد",    it: "Scienze del Corano e Tajwid",    icon: "📖" },
    { id: "fiqh",    ar: "الفقه والعبادات",         it: "Giurisprudenza e Culto",         icon: "🕋" },
    { id: "general", ar: "متفرقات وثقافة عامة",     it: "Varie e Cultura Generale",       icon: "💡" }
  ]
};
