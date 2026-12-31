import { describe, expect, it } from "vitest";
import { contrast, isWeak } from "./contrast";
import { orderTabs } from "./order";

describe("المظهر", () => {
  it("يحذر من ضعف القراءة", () => {
    expect(contrast("#000000", "#FFFFFF")).toBeCloseTo(21);
    expect(isWeak({ background: "#FFFFFF", card: "#FFFFFF", primary: "#000000", secondary: "#000000", text: "#CCCCCC" })).toBe(true);
  });
  it("يرتب التبويبات دون ضياع", () => {
    const tabs = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(orderTabs(tabs, ["c", "x", "a"]).map((t) => t.id)).toEqual(["c", "a", "b"]);
  });
});