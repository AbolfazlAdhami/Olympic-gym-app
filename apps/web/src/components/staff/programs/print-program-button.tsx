"use client";

import { Button } from "@ui/button";

export function PrintProgramButton() {
  return (
    <Button type="button" onClick={() => window.print()}>
      چاپ برنامه
    </Button>
  );
}
