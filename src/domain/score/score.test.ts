import { describe, expect, it } from "vitest";
import { activeModes, planToggle, requirementFor } from "@/domain/modes/modes";
import { score } from "./score";

describe("العبادات", () => {
  it("إنجاز جزئي، والمعفى خارج المقام", () => {
    expect(score([
      { done: 4, target: 8, requirement: "required" },
      { done: 1, target: 1, requirement: "required" },
      { done: 0, target: 1, requirement: "exempt" },
    ])).toBe(75);
    expect(score([])).toBeNull();
  });
  it("جدول العذر والسفر", () => {
    expect(requirementFor("fard", new Set(["excuse"]))).toBe("exempt");
    expect(requirementFor("adhkar", new Set(["excuse"]))).toBe("required");
    expect(requirementFor("fard", new Set(["travel"]))).toBe("required");
    expect(requirementFor("rawatib", new Set(["travel"]))).toBe("optional");
  });
  it("إيقاف الوضع اليوم يبقي أمس", () => {
    const [period] = planToggle([], "travel", "2027-03-01", "a", 1);
    const [closed] = planToggle([period], "travel", "2027-03-02", "b", 2);
    expect(activeModes([closed], "2027-03-01").has("travel")).toBe(true);
    expect(activeModes([closed], "2027-03-02").has("travel")).toBe(false);
  });
});