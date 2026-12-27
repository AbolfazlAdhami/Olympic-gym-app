import assert from "node:assert/strict";
import test from "node:test";
import { palettes } from "./palettes";

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const [red, green, blue] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

function contrast(first: string, second: string): number {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("body, accent text, and button labels remain readable in both palettes", () => {
  for (const [mode, color] of Object.entries(palettes)) {
    assert.ok(contrast(color.text, color.background) >= 4.5, `${mode} body text`);
    assert.ok(contrast(color.primaryText, color.background) >= 4.5, `${mode} accent text`);
    assert.ok(contrast(color.onPrimary, color.primary) >= 4.5, `${mode} button label`);
  }
});

test("floating tab labels have sufficient contrast in both palettes", () => {
  for (const [mode, color] of Object.entries(palettes)) {
    assert.ok(contrast(color.primaryText, color.primaryMuted) >= 4.5, `${mode} selected tab`);
    assert.ok(contrast(color.textSubtle, color.surface) >= 4.5, `${mode} unselected tab`);
  }
});
