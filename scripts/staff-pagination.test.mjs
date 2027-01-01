import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";

const apiUrl = process.env.OLYMPIC_TEST_API_URL;
const webUrl = process.env.OLYMPIC_TEST_WEB_URL;
const programPath = "/admin/coach/programs/";

function request(url, options = {}) {
  return fetch(url, { signal: AbortSignal.timeout(30_000), redirect: "manual", ...options });
}

async function waitFor(url) {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    try {
      const response = await request(url, { signal: AbortSignal.timeout(5_000) });
      await response.body?.cancel();
      if (response.ok) return;
    } catch {
      // Servers may still be starting or compiling the route.
    }
    await delay(500);
  }
  assert.fail(`Timed out waiting for ${url}`);
}

async function api(path, { status = 200, token, body, method = body === undefined ? "GET" : "POST" } = {}) {
  const response = await request(`${apiUrl}/${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert.equal(response.status, status, path);
  if (status === 204 || status >= 400) {
    await response.body?.cancel();
    return;
  }
  const envelope = await response.json();
  assert.equal(envelope.success, true, path);
  return envelope.data;
}

async function createAdmin(phone) {
  const output = execFileSync("npm", ["--silent", "run", "staff:invite", "-w", "@gym-app/api", "--", "admin", phone], {
    encoding: "utf8",
  });
  const inviteCode = output.match(/Staff invitation code \(expires in 24 hours\): ([A-Za-z0-9_-]{43})/)?.[1];
  assert.ok(inviteCode, "Missing admin invitation");
  const credentials = { phone, password: randomBytes(24).toString("base64url") };
  await api("staff/signup", { status: 204, body: { ...credentials, inviteCode } });
  return login(credentials, "admin");
}

async function login(credentials, role) {
  const session = await api("staff/login", { body: credentials });
  assert.equal(session.role, role);
  assert.ok(typeof session.accessToken === "string" && /^[A-Za-z0-9_-]{43}$/.test(session.accessToken), "Missing access token");
  return session.accessToken;
}

const coachDetails = {
  fullName: "Olympic Test Coach",
  city: "Tehran",
  coachingMode: "hybrid",
  specialty: "Strength training",
  experienceYears: 0,
  bio: "Coaches beginning lifters.",
};

async function applyAsCoach(phone, details = coachDetails) {
  const credentials = { phone, password: randomBytes(24).toString("base64url") };
  await api("staff/coach-applications", { status: 204, body: { ...credentials, details: details ?? undefined } });
  return credentials;
}

async function applicationId(admin, credentials) {
  const applications = await api("staff/coach-applications", { token: admin });
  const application = applications.find(row => row.phone === `+98${credentials.phone.slice(1)}`);
  assert.ok(application, "Missing pending coach application");
  return application.id;
}

async function createCoach(admin, phone) {
  const credentials = await applyAsCoach(phone);
  const id = await applicationId(admin, credentials);
  await api(`staff/coach-applications/${id}/approve`, { token: admin, status: 204, body: {} });
  return login(credentials, "coach");
}

async function createPrograms(token, coach, count) {
  const programs = [];
  for (let index = 1; index <= count; index++) {
    const title = `Pagination test Coach ${coach} ${String(index).padStart(2, "0")}`;
    const program = await api("staff/programs", {
      status: 201,
      token,
      body: { title, exercises: [{ exerciseId: "0001", day: 1, sets: 3, reps: 10 }] },
    });
    assert.equal(program.title, title);
    programs.push(program);
  }
  return programs.reverse();
}

function web(path, token) {
  return request(new URL(path, webUrl), {
    headers: token ? { Cookie: `olympic_staff_access=${token}` } : {},
  });
}

function pageLink(html, page) {
  const links = Array.from(html.matchAll(/href="(\/admin\/coach\?[^"<>]+)"/g), ([, href]) => href.replaceAll("&amp;", "&"));
  return links.find(href => (new URL(href, webUrl).searchParams.get("programPage") ?? "1") === String(page));
}

async function checkPage(path, token, expected) {
  const response = await web(path, token);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  const ids = Array.from(html.matchAll(/href="\/admin\/coach\/programs\/([a-f0-9-]{36})"/g), ([, id]) => id);
  assert.deepEqual(ids, expected.map(program => program.id), path);
  return html;
}

test("PostgreSQL staff dashboards, pagination and web role access", { timeout: 240_000 }, async () => {
  assert.ok(apiUrl && webUrl, "Run the integration test with npm run test:staff-pagination");
  await Promise.all([waitFor(`${apiUrl}/health/ready`), waitFor(`${webUrl}/admin/login`)]);
  const admin = await createAdmin("09120000001");
  const coachA = await createCoach(admin, "09120000002");
  const coachB = await createCoach(admin, "09120000003");
  const studentPhone = "09120000004";
  await api("auth/signup", { status: 201, body: { phone: studentPhone, password: randomBytes(24).toString("base64url") } });
  const assignment = { coachPhone: "09120000002", studentPhone, assigned: true };
  await api("staff/coach-students", { token: admin, status: 204, body: assignment });
  await api("staff/users", { token: coachA, status: 403 });
  assert.equal((await api("staff/coaches", { token: admin })).length, 2);
  assert.equal((await api("staff/users", { token: admin })).length, 4);
  assert.deepEqual((await api("staff/students", { token: coachA })).map(row => row.phone), ["+989120000004"]);
  assert.deepEqual(await api("staff/students", { token: coachB }), []);
  const students = await web("/admin/coach/students", coachA);
  assert.equal(students.status, 200);
  assert.match(await students.text(), /\+989120000004/);
  await api("staff/coach-students", { token: admin, status: 204, body: { ...assignment, assigned: false } });
  assert.deepEqual(await api("staff/students", { token: coachA }), []);
  const programsA = await createPrograms(coachA, "A", 25);
  const programsB = await createPrograms(coachB, "B", 3);
  const allPrograms = [...programsB, ...programsA];

  assert.deepEqual(await api("staff/programs", { token: admin }), allPrograms);
  assert.deepEqual(await api("staff/programs?offset=20&limit=20", { token: coachA }), programsA.slice(20));
  await api(`staff/programs/${programsB[0].id}`, { token: coachA, status: 404 });
  await api("staff/programs?limit=51", { token: admin, status: 400 });

  const firstPage = "/admin/coach?q=0001&program=Pagination+test";
  for (const [token, expected] of [[admin, allPrograms], [coachA, programsA]]) {
    const first = await checkPage(firstPage, token, expected.slice(0, 20));
    const next = pageLink(first, 2);
    assert.ok(next, "Missing next-page link");
    const nextParams = new URL(next, webUrl).searchParams;
    assert.equal(nextParams.get("program"), "Pagination test");
    assert.equal(nextParams.get("q"), "0001");
    const second = await checkPage(next, token, expected.slice(20));
    assert.ok(pageLink(second, 1), "Missing previous-page link");
    assert.equal(pageLink(second, 3), undefined);
    const searchForm = second.match(/<form\b[^>]*>(?:(?!<\/form>)[\s\S])*?name="program"[\s\S]*?<\/form>/)?.[0];
    assert.ok(searchForm, "Missing saved-program search form");
    assert.doesNotMatch(searchForm, /name="programPage"/);
  }
  const coachBPage = await checkPage(firstPage, coachB, programsB);
  assert.equal(pageLink(coachBPage, 2), undefined);
  await checkPage("/admin/coach?program=Pagination+test+Coach+B", coachA, []);

  const programUrl = `${programPath}${programsB[0].id}`;
  const allowed = await web(programUrl, admin);
  assert.equal(allowed.status, 200);
  assert.ok((await allowed.text()).includes(programsB[0].title));
  const denied = await web(programUrl, coachA);
  // Next can stream the not-found UI after HTTP headers were sent.
  assert.ok(denied.status === 200 || denied.status === 404);
  const deniedHtml = await denied.text();
  assert.match(deniedHtml, /This page could not be found|NEXT_HTTP_ERROR_FALLBACK;404/);
  assert.ok(!deniedHtml.includes(programsB[0].title));

  const dashboard = await web("/admin", coachA);
  assert.equal(dashboard.status, 307);
  assert.equal(new URL(dashboard.headers.get("location"), webUrl).pathname, "/admin/coach");
  await dashboard.body?.cancel();
});

test("PostgreSQL coach signup and approval", { timeout: 240_000 }, async () => {
  assert.ok(apiUrl && webUrl, "Run the integration test with npm run test:coach-signup");
  await Promise.all([waitFor(`${apiUrl}/health/ready`), waitFor(`${webUrl}/admin/coach-signup`)]);
  const admin = await createAdmin("09120000011");
  const credentials = await applyAsCoach("09120000012", null);
  const id = await applicationId(admin, credentials);
  const approvalPath = `staff/coach-applications/${id}/approve`;
  await api("staff/login", { status: 409, body: credentials });
  const memberSession = await api("auth/login", { body: credentials });
  const program = { title: "Approval smoke test", exercises: [{ exerciseId: "0001", day: 1, sets: 3, reps: 10 }] };
  await api("staff/programs", { token: memberSession.accessToken, status: 403, body: program });
  await api(approvalPath, { token: memberSession.accessToken, status: 403, body: {} });
  await api(approvalPath, { token: admin, status: 409, body: {} });
  const incompleteQueue = await web("/admin/coach-applications", admin);
  assert.equal(incompleteQueue.status, 200);
  assert.match(await incompleteQueue.text(), /در انتظار تکمیل اطلاعات مربی‌گری/);
  await api("staff/coach-applications/me", { method: "PUT", token: memberSession.accessToken, status: 204, body: coachDetails });
  const queue = await web("/admin/coach-applications", admin);
  assert.equal(queue.status, 200);
  const queueHtml = await queue.text();
  assert.match(queueHtml, /\+989120000012/);
  assert.match(queueHtml, /Strength training/);
  await api(approvalPath, { token: admin, status: 204, body: {} });
  assert.deepEqual(await api("staff/coach-applications", { token: admin }), []);
  const coach = await login(credentials, "coach");
  await api(approvalPath, { token: coach, status: 403, body: {} });
  const created = await api("staff/programs", { token: coach, status: 201, body: program });
  await checkPage("/admin/coach", coach, [created]);
});
