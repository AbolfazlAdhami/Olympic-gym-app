import Link from "next/link";
import styles from "@/styles/landing.module.css";

type LandingPlansProps = {
  storeUrl: string;
  coachSignup: string;
};

export function LandingPlans({ storeUrl, coachSignup }: LandingPlansProps) {
  return (
    <section className={`${styles.plans} ${styles.frame}`} id="plans" aria-labelledby="plans-title">
      <h2 id="plans-title">پلن‌های المپیک</h2>
      <div className={styles.planGrid}>
        <article className={styles.planCard}>
          <h3 lang="en" dir="ltr">
            Olympic Free
          </h3>
          <p className={styles.planStatus}>رایگان</p>
          <ul>
            <li>جست‌وجو در کتابخانهٔ کامل حرکات، همراه عکس و GIF</li>
            <li>ساخت و ویرایش یک برنامهٔ دستی با حساب تأییدشده</li>
            <li>به‌زودی: یک برنامهٔ هوشمند رایگان برای هر حساب تأییدشده</li>
          </ul>
          <a className={styles.planAction} href={storeUrl}>
            دریافت از مایکت
          </a>
        </article>

        <article className={`${styles.planCard} ${styles.proPlan}`}>
          <h3 lang="en" dir="ltr">
            Olympic Pro
          </h3>
          <p className={styles.planStatus}>اشتراک ماهانه · به‌زودی</p>
          <ul>
            <li>ذخیرهٔ چند برنامهٔ دستی و سهمیهٔ ماهانهٔ برنامهٔ هوشمند</li>
            <li>دریافت برنامه از مربی داخل اپ</li>
            <li>ثبت تمرین و عادت‌ها، تحلیل پیشرفت و امکانات تغذیه پس از انتشار</li>
          </ul>
        </article>

        <article className={styles.planCard}>
          <h3 lang="en" dir="ltr">
            Olympic Coach
          </h3>
          <p className={styles.planStatus}>پنل مربی پس از تأیید درخواست</p>
          <ul>
            <li>مدیریت شاگردان اختصاص‌یافته</li>
            <li>ساخت، ذخیره و چاپ برنامهٔ تمرینی</li>
            <li>به‌زودی: پلن‌ها بر اساس تعداد شاگرد فعال و ارسال برنامه به شاگرد دارای Pro</li>
          </ul>
          <Link className={styles.planAction} href={coachSignup}>
            ثبت‌نام مربی
          </Link>
        </article>
      </div>
    </section>
  );
}
