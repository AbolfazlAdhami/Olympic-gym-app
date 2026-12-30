import Form from "next/form";
import Link from "next/link";
import { requireStaff } from "@features/staff/auth/staff-session";
import { staffLogout } from "@features/staff/auth/actions";
import { Button } from "@ui";
import { pageSize, readCatalog, readCatalogFilters } from "@features/catalog";

const formatNumber = new Intl.NumberFormat("fa-IR");

export default async function AdminPage({ searchParams }: { searchParams: { q?: string | string[]; page?: string | string[] } }) {
  await requireStaff(true);

  const { search, page } = readCatalogFilters(searchParams);
  const [release, exercises] = await readCatalog(search, page);
  const totalPages = Math.ceil((exercises?.total ?? 0) / pageSize);

  function pageLink(targetPage: number) {
    return { pathname: "/admin", query: { q: search || undefined, page: targetPage } };
  }

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <Link className="wordmark" href="/" aria-label="المپیک، صفحهٔ اصلی" lang="en" dir="ltr">
          <span className="brand-mark" aria-hidden="true" /> OLYMPIC
        </Link>
        <nav aria-label="ناوبری مدیریت">
          <a href="#overview">نمای کلی</a>
          <Link href="/admin/users">کاربران</Link>
          <Link href="/admin/users?role=coach">مربی‌ها</Link>
          <Link href="/admin/coach-applications">درخواست‌های مربی‌گری</Link>
          <a href="#catalog">فهرست حرکات</a>
          <Link href="/admin/coach">برنامه‌های تمرینی</Link>
          <Link href="/">صفحهٔ اصلی</Link>
          <form action={staffLogout}>
            <Button type="submit" variant="outline">
              خروج
            </Button>
          </form>
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header" id="overview">
          <div>
            <h1>داشبورد مدیریت</h1>
            <p>فهرست حرکات منتشرشده</p>
          </div>
        </header>

        <dl className="stats">
          <div>
            <dt>حرکات منتشرشده</dt>
            <dd>{release ? formatNumber.format(release.count) : "در دسترس نیست"}</dd>
          </div>
          <div>
            <dt>نسخهٔ ساختار داده</dt>
            <dd>{release ? formatNumber.format(release.schemaVersion) : "در دسترس نیست"}</dd>
          </div>
          <div>
            <dt>شناسهٔ انتشار</dt>
            <dd>{release ? <bdi title={release.releaseId}>{release.releaseId.slice(0, 12)}</bdi> : "در دسترس نیست"}</dd>
          </div>
        </dl>

        <section className="catalog-panel" id="catalog" aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <h2 id="catalog-title">فهرست حرکات</h2>
            <Form action="/admin" className="search-form">
              <label className="visually-hidden" htmlFor="exercise-search">
                نام حرکت
              </label>
              <input id="exercise-search" name="q" defaultValue={search} key={search} maxLength={100} placeholder="نام حرکت" />
              <button className="primary-button" type="submit">
                جست‌وجو
              </button>
              {search && <Link href="/admin">پاک کردن</Link>}
            </Form>
          </div>

          {!exercises ? (
            <p className="catalog-message">فهرست حرکات در دسترس نیست. اتصال به API را بررسی کنید.</p>
          ) : exercises.items.length === 0 ? (
            <p className="catalog-message">در این صفحه حرکتی پیدا نشد.</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">شناسه</th>
                    <th scope="col">نام حرکت</th>
                    <th scope="col">ناحیهٔ بدن</th>
                    <th scope="col">تجهیزات</th>
                  </tr>
                </thead>
                <tbody>
                  {exercises.items.map((exercise) => (
                    <tr key={exercise.id}>
                      <td>
                        <bdi>{exercise.id}</bdi>
                      </td>
                      <th scope="row">{exercise.name}</th>
                      <td>
                        <bdi>{exercise.body_part}</bdi>
                      </td>
                      <td>
                        <bdi>{exercise.equipment}</bdi>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {exercises && (page > 1 || totalPages > 1) && (
            <nav className="pagination" aria-label="صفحه‌بندی حرکات">
              {page > 1 && (
                <Link href={pageLink(page <= totalPages + 1 ? page - 1 : 1)} prefetch={false}>
                  {page <= totalPages + 1 ? "صفحهٔ قبل" : "صفحهٔ اول"}
                </Link>
              )}
              <span>صفحهٔ {formatNumber.format(page)}</span>
              {page < totalPages && (
                <Link href={pageLink(page + 1)} prefetch={false}>
                  صفحهٔ بعد
                </Link>
              )}
            </nav>
          )}
        </section>
      </main>
    </div>
  );
}
