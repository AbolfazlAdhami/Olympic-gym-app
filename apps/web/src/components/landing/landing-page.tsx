import Image from "next/image";
import Link from "next/link";
import { HeroVisual } from "./hero-visual";
import { LandingPlans } from "./landing-plans";
import styles from "@/styles/landing.module.css";

const storeUrl = "https://myket.ir/app/com.abolfazl.olympicgym";
const coachPanel = "/admin/coach";
const coachSignup = "/admin/coach-signup";

const features = [
  {
    title: "جست‌وجو و فیلتر حرکات",
    description: "حرکت را با نام فارسی پیدا کن و فهرست را بر اساس ناحیهٔ بدن و تجهیزات محدود کن.",
  },
  {
    title: "راهنمای تصویری حرکات",
    description: "تصویر و نمایش متحرک حرکت را ببین، عضلهٔ هدف و تجهیزات را بشناس و حرکات مرتبط را مرور کن.",
  },
  {
    title: "مرور آفلاین حرکات اخیر",
    description: "بعد از باز کردن حرکت، جزئیات ذخیره‌شدهٔ آن را با حساب واردشده حتی هنگام قطع اینترنت ببین.",
  },
  {
    title: "برنامهٔ تمرینی شخصی",
    description: "با حساب تأییدشده، از فهرست حرکات برنامه بساز و روزهای تمرین، ست‌ها و تکرارها را تعیین کن.",
  },
  {
    title: "پروفایل ورزشی",
    description: "قد، سن، سابقه و هدف تمرینت را در پروفایل ورزشی ثبت و به‌روز کن.",
  },
  {
    title: "ثبت وزن و روند پیشرفت",
    description: "وزن روزانه‌ات را ثبت کن و تغییرات آن را در نمودار پیگیری کن.",
  },
] as const;

export default function LandingPage() {
  return (
    <div className={styles.landing}>
      <header className={`${styles.header} ${styles.frame}`}>
        <Link className={styles.brand} href="/" aria-label="المپیک، صفحهٔ اصلی">
          <Image src="/images/olympic-navbar.svg" alt="" width={135} height={38} loading="eager" unoptimized />
        </Link>
        <nav aria-label="ناوبری اصلی">
          <a href="#plans">پلن‌ها</a>
          <a href="#features">امکانات اپ</a>
          <Link href={coachPanel}>پنل مربی</Link>
          <Link href={coachSignup}>ثبت‌نام مربی</Link>
        </nav>
      </header>

      <main>
        <section className={`${styles.hero} ${styles.frame}`} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>اپلیکیشن بدنسازی المپیک</p>
            <h1 id="hero-title">
              تمرین کن.
              <br />
              <span>با شناخت حرکت.</span>
            </h1>
            <p className={styles.lede}>حرکت مناسب را پیدا کن، اجرای درست آن را ببین و با شناخت عضلهٔ هدف تمرین کن.</p>
            <a className={styles.download} href={storeUrl}>
              دریافت از مایکت <span aria-hidden="true">↗</span>
            </a>
            <p className={styles.platform}>برای اندروید · مشاهدهٔ رایگان حرکات</p>
          </div>
          <HeroVisual />
        </section>

        <LandingPlans storeUrl={storeUrl} coachSignup={coachSignup} />

        <section className={`${styles.features} ${styles.frame}`} id="features" aria-labelledby="features-title">
          <h2 id="features-title">امکانات نسخهٔ جدید المپیک</h2>
          <ul className={styles.featureGrid}>
            {features.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.coaching} ${styles.frame}`} aria-labelledby="coach-title">
          <div>
            <h2 id="coach-title">المپیک برای مربی‌ها</h2>
            <p>شاگردهای اختصاص‌یافته‌ات را ببین، با حرکات المپیک برنامه بساز و نسخهٔ چاپی بگیر. شروع کار در پنل پس از تأیید درخواست مربی‌گری است.</p>
          </div>
          <div className={styles.coachActions}>
            <Link className={styles.coachSignup} href={coachSignup}>
              ثبت‌نام مربی
            </Link>
            <Link href={coachPanel}>رفتن به پنل مربی</Link>
          </div>
        </section>

        <section className={`${styles.planned} ${styles.frame}`} aria-labelledby="planned-title">
          <h2 id="planned-title">در نقشهٔ راه</h2>
          <p>برنامه‌سازی با کمک هوش مصنوعی، ثبت تمرین و وزنه‌ها، پیگیری خواب و عادت‌ها، و ثبت تغذیه.</p>
        </section>
      </main>

      <footer className={`${styles.footer} ${styles.frame}`}>
        <span>المپیک</span>
        <a href={storeUrl}>دریافت اپ از مایکت</a>
      </footer>
    </div>
  );
}
