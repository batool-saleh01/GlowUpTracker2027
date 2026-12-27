import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const ar = {
  nav: {
    goals: "2027", deen: "الدين", habits: "العادات", money: "المال", lists: "قوائم",
    settings: "الإعدادات", body: "قياسات الجسم", calendar: "التقويم",
    cleaning: "مهام التنظيف", review: "التحليل الشهري",
    menu: "القائمة", close: "إغلاق", main: "التبويبات الرئيسية",
  },
  theme: { nature: "الطبيعة المتوازنة", warm: "السكينة الدافئة", focus: "التركيز العميق" },
  mode: { auto: "تلقائي", light: "نهاري", dark: "ليلي" },
};

i18n.use(initReactI18next).init({
  lng: "ar",
  resources: { ar: { translation: ar } },
  initAsync: false,
});

export default i18n;