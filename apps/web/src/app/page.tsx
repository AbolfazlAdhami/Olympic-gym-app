import Image from "next/image";
import Link from "next/link";
import benchPress from "./assets/bench-press.jpg";

const storeUrl = "https://myket.ir/app/com.abolfazl.olympicgym";

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="site-header frame">
        <Link className="wordmark" href="/" aria-label="المپیک، صفحهٔ اصلی" lang="en" dir="ltr">
          <span className="brand-mark" aria-hidden="true" /> OLYMPIC
        </Link>
        <nav aria-label="ناوبری اصلی">
          <a href="#features">امکانات</a>
          <a href={storeUrl}>
            دریافت اپ <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <main>
        <section className="hero frame" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span aria-hidden="true" /> اپلیکیشن بدنسازی المپیک
            </p>
            <h1 id="hero-title">
              تمرین کن.
              <br />
              <em>با شناخت حرکت.</em>
            </h1>
            <p className="lede">حرکت مناسب را پیدا کن، اجرای آن را ببین و بدان در هر تمرین کدام عضله را درگیر می‌کنی.</p>
            <a className="primary-button" href={storeUrl}>
              دریافت از مایکت <span aria-hidden="true">↗</span>
            </a>
            <p className="platform-note">برای اندروید · مشاهدهٔ رایگان حرکات</p>
          </div>

          <div className="hero-art">
            <div className="exercise-preview">
              <div className="preview-heading">
                <span>نمونه‌ای از کتابخانهٔ حرکات</span>
                <span className="preview-indicator" aria-hidden="true" />
              </div>
              <Image src={benchPress} alt="نمای اجرای حرکت پرس سینه با هالتر" loading="eager" unoptimized />
              <div className="preview-caption">
                <strong>پرس سینه با هالتر</strong>
                <span>سینه</span>
              </div>
            </div>
          </div>
        </section>

        <section className="features frame" id="features" aria-labelledby="features-title">
          <h2 id="features-title">از جست‌وجو تا اجرا</h2>
          <div className="feature-grid">
            <article>
              <h3>جست‌وجوی حرکات</h3>
              <p>حرکت را با نام فارسی‌اش پیدا کن یا با دسته‌بندی و تجهیزات فهرست را محدود کن.</p>
            </article>
            <article>
              <h3>نمایش نحوهٔ اجرا</h3>
              <p>تصویر و نمایش متحرک هر حرکت را ببین و با شکل اجرای آن آشنا شو.</p>
            </article>
            <article>
              <h3>عضلات و تجهیزات</h3>
              <p>پیش از شروع، عضلهٔ هدف و وسیلهٔ لازم برای حرکت را بررسی کن.</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="site-footer frame">
        <span>المپیک</span>
        {process.env.NODE_ENV === "development" && <Link href="/admin">پیش‌نمایش مدیریت</Link>}
      </footer>
    </div>
  );
}
