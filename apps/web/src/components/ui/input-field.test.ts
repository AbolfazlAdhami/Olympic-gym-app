import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { InputField, SelectField } from "./input-field";
import { Button } from "./button";

test("labeled inputs retain native attributes and connect hints and field errors", () => {
  const html = renderToStaticMarkup(createElement(InputField, {
    id: "coach-phone",
    label: "شمارهٔ همراه",
    name: "phone",
    type: "tel",
    required: true,
    "aria-describedby": "phone-hint",
    error: "شمارهٔ همراه را بررسی کنید.",
  }));
  assert.match(html, /<label[^>]* for="coach-phone"/);
  assert.match(html, /<input[^>]*\btype="tel"/);
  assert.match(html, /<input[^>]*\bname="phone"/);
  assert.match(html, /<input[^>]*\brequired=""/);
  assert.match(html, /aria-describedby="phone-hint coach-phone-error"/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /id="coach-phone-error"/);
});

test("the styled select retains its native control, default value, and hint", () => {
  const html = renderToStaticMarkup(createElement(SelectField, {
    id: "coach-mode", name: "coachingMode", label: "شیوهٔ مربی‌گری", hint: "یک گزینه را انتخاب کنید", defaultValue: "online",
  }, createElement("option", { value: "online" }, "آنلاین")));
  assert.match(html, /<select[^>]*name="coachingMode"/);
  assert.match(html, /<option value="online" selected="">/);
  assert.match(html, /aria-describedby="coach-mode-hint"/);
  assert.match(html, /id="coach-mode-hint"/);
});

test("a busy submit button exposes its status and is disabled", () => {
  const html = renderToStaticMarkup(createElement(Button, { type: "submit", busy: true }, "در حال ارسال"));
  assert.match(html, /<button[^>]*type="submit"/);
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-busy="true"/);
});
