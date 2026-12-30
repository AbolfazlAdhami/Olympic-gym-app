import { staffEndpoints } from "@endpoints";
import Link from "next/link";
import { isRecord } from "@/utils";
import { staffRequest } from "@/lib/staff/session";
import { Button } from "@ui";
import { approveCoach } from "@/lib/staff/actions/accounts";

const pageSize = 20;
const lastPage = Math.floor(100_000 / pageSize) + 1;
const number = new Intl.NumberFormat("fa-IR");
const roles = { admin: "مدیر", coach: "مربی", member: "کاربر" };

type Account = { id: string; name: string | null; phone: string; role: keyof typeof roles };

function isAccount(value: unknown): value is Account {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.phone === "string" &&
    (value.name === null || typeof value.name === "string") &&
    (value.role === "member" || value.role === "coach" || value.role === "admin")
  );
}

export async function AccountDirectory({ kind, requestedPage }: { kind: keyof typeof staffEndpoints.directory; requestedPage?: string | string[] }) {
  const page = typeof requestedPage === "string" && /^[1-9][0-9]*$/.test(requestedPage) ? Math.min(Number(requestedPage), lastPage) : 1;
  const { data } = await staffRequest(`${staffEndpoints.directory[kind]}?offset=${(page - 1) * pageSize}&limit=${pageSize + 1}`);
  if (!Array.isArray(data) || !data.every(isAccount)) {
    return <p role="status">فهرست در دسترس نیست. دوباره تلاش کنید.</p>;
  }

  const rows = data.slice(0, pageSize);
  const next = data.length > pageSize && page < lastPage;
  const pageLink = (target: number) => ({
    pathname: kind === "students" ? "/admin/coach/students" : kind === "coach-applications" ? "/admin/coach-applications" : "/admin/users",
    query: { page: target, role: kind === "coaches" ? "coach" : undefined },
  });
  return (
    <>
      {rows.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">نام</th>
                <th scope="col">شمارهٔ همراه</th>
                {kind === "users" && <th scope="col">نقش</th>}
                {kind === "coach-applications" && <th scope="col">تأیید</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.name ?? "ثبت نشده"}</th>
                  <td>
                    <bdi dir="ltr">{row.phone}</bdi>
                  </td>
                  {kind === "users" && <td>{roles[row.role]}</td>}
                  {kind === "coach-applications" && (
                    <td>
                      <form action={approveCoach}>
                        <input type="hidden" name="id" value={row.id} />
                        <Button type="submit" variant="outline" aria-label={`تأیید درخواست ${row.phone}`}>
                          تأیید درخواست
                        </Button>
                      </form>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>{kind === "coach-applications" ? "درخواستی در این صفحه وجود ندارد." : kind === "students" && page === 1 ? "هنوز شاگردی به شما اختصاص داده نشده است." : "حسابی در این صفحه وجود ندارد."}</p>
      )}
      {(page > 1 || next) && (
        <nav className="pagination" aria-label="صفحه‌بندی حساب‌ها">
          {page > 1 && <Link href={pageLink(rows.length ? page - 1 : 1)}>{rows.length ? "صفحهٔ قبل" : "صفحهٔ اول"}</Link>}
          <span>صفحهٔ {number.format(page)}</span>
          {next && <Link href={pageLink(page + 1)}>صفحهٔ بعد</Link>}
        </nav>
      )}
    </>
  );
}
