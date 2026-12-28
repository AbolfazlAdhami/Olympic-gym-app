export const featurePages = {
  programs: {
    title: "برنامهٔ تمرینی",
    icon: "clipboard-outline",
    description: "ساخت و ذخیرهٔ برنامهٔ تمرینی بر اساس هدف و روزهای آزاد هفته.",
    highlights: ["یک برنامهٔ اولیهٔ رایگان برای هر حساب تأییدشده", "مرور حرکت‌ها، ست‌ها و تکرارها پیش از ذخیره و شروع"],
  },
  nutrition: {
    title: "تغذیه",
    icon: "restaurant-outline",
    description: "وعده‌ها و خوراکی‌های روزانه در یک دفتر غذایی.",
    highlights: ["جست‌وجوی خوراکی‌ها با نام فارسی", "ثبت مقدار مصرف با واحدهایی مثل عدد و گرم"],
  },
  habits: {
    title: "عادت‌ها",
    icon: "calendar-outline",
    description: "پیگیری عادت‌هایی که به تداوم تمرین کمک می‌کنند.",
    highlights: ["ثبت خواب و تمرین روزانه", "مرور سابقهٔ عادت‌ها در هفته"],
  },
  progress: {
    title: "پیشرفت",
    icon: "analytics-outline",
    description: "مرور تغییرات وزن و روند تمرین در طول زمان.",
    highlights: ["مشاهدهٔ روند وزن", "مرور تداوم تمرین و تغییرات قدرت"],
  },
  subscription: {
    title: "پلن‌ها و پرداخت",
    icon: "card-outline",
    description: "پلن‌های اشتراک و پرداخت از طریق مایکت در حال آماده‌سازی‌اند.",
    highlights: ["مرور امکانات هر پلن پیش از خرید", "خرید و بازیابی اشتراک در مایکت پس از فعال‌شدن پرداخت"],
  },
} as const;

export type FeaturePageId = keyof typeof featurePages;

export function isFeaturePageId(id: string | undefined): id is FeaturePageId {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(featurePages, id);
}
