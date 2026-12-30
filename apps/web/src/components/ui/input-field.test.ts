import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { InputField } from "./input-field";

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
  assert.match(html, /<label for="coach-phone">/);
  assert.match(html, /<input[^>]*\btype="tel"/);
  assert.match(html, /<input[^>]*\bname="phone"/);
  assert.match(html, /<input[^>]*\brequired=""/);
  assert.match(html, /aria-describedby="phone-hint coach-phone-error"/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /id="coach-phone-error"/);
});
