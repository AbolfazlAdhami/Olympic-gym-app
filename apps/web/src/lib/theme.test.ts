import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { palettes } from "../../../mobile/src/styles/palettes";

test("the web theme uses the Olympic mobile palette in both color schemes", () => {
  const stylesheet = readFileSync(resolve(__dirname, "../app/globals.css"), "utf8");
  const [dark, light] = stylesheet.split(/@media\s*\(prefers-color-scheme:\s*light\)/);
  assert.ok(light, "light palette media query");
  assert.match(dark, /color-scheme:\s*dark;/);
  assert.match(light, /color-scheme:\s*light;/);

  const readColors = (css: string) => Object.fromEntries(
    Array.from(css.matchAll(/--olympic-([\w-]+):\s*(#[\da-f]{6});/gi), ([, name, value]) => [name, value]),
  );
  const darkColors = readColors(dark);
  const lightColors = { ...darkColors, ...readColors(light) };
  const tokens = {
    background: "background",
    surface: "surface",
    "surface-raised": "surfaceRaised",
    border: "border",
    text: "text",
    "text-muted": "textMuted",
    "text-subtle": "textSubtle",
    primary: "primary",
    "primary-text": "primaryText",
    "primary-pressed": "primaryPressed",
    "primary-muted": "primaryMuted",
    "on-primary": "onPrimary",
  } as const;

  for (const [token, key] of Object.entries(tokens)) {
    assert.equal(darkColors[token], palettes.dark[key].toLowerCase(), `dark ${token}`);
    assert.equal(lightColors[token], palettes.light[key].toLowerCase(), `light ${token}`);
  }
});
