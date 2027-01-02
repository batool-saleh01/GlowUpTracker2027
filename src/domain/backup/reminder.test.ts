import { describe, expect, it } from "vitest";
import { shouldRemind } from "./reminder";

describe("تذكير النسخ", () => {
  it("أسبوعي واختياري", () => {
    expect(shouldRemind(false, undefined, "2027-01-08")).toBe(false);
    expect(shouldRemind(true, undefined, "2027-01-08")).toBe(true);
    expect(shouldRemind(true, "2027-01-02", "2027-01-08")).toBe(false);
    expect(shouldRemind(true, "2027-01-01", "2027-01-08")).toBe(true);
  });
});