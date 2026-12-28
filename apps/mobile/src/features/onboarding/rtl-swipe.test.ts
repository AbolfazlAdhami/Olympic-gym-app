import assert from "node:assert/strict";
import test from "node:test";
import { rtlSwipeStep } from "./rtl-swipe";

test("a rightward onboarding swipe advances and a leftward swipe goes back", () => {
  assert.equal(rtlSwipeStep(60, 10, 42), 1);
  assert.equal(rtlSwipeStep(-60, -10, 42), -1);
});

test("onboarding ignores vertical and short swipes", () => {
  assert.equal(rtlSwipeStep(48, -75, 42), 0);
  assert.equal(rtlSwipeStep(-20, 2, 42), 0);
  assert.equal(rtlSwipeStep(50, 50, 42), 0);
});
