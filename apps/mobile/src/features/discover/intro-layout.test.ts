import assert from "node:assert/strict";
import test from "node:test";
import { introLayout } from "./intro-layout";

test("intro screens stack on narrow displays and with large text", () => {
  for (const [width, scale] of [[320, 1], [700, 1.4]]) {
    const layout = introLayout(width, scale);
    assert.equal(layout.split, false);
    assert.equal(layout.shortcutWidth, layout.contentWidth);
    assert.equal(layout.toolColumns, 1);
  }
});

test("intro grids fill their content width with equal tracks and consistent gaps", () => {
  const phone = introLayout(390, 1);
  assert.equal(2 * phone.shortcutWidth + phone.columnGap, phone.contentWidth);
  const wide = introLayout(1024, 1);
  assert.equal(wide.width, 720);
  assert.equal(wide.split, true);
  assert.equal(3 * wide.toolWidth + 2 * wide.columnGap, wide.contentWidth);
});
