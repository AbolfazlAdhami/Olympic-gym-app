import assert from "node:assert/strict";
import { test } from "node:test";
import { cn } from "./index";

test("cn accepts conditional classes and lets later Tailwind classes override conflicting ones", () => {
  assert.equal(
    cn("px-4 hover:bg-black", [false, "grid"], { "font-bold": true, hidden: false }, "px-2 hover:bg-white"),
    "grid font-bold px-2 hover:bg-white",
  );
});
