import { describe, expect, it } from "vitest";
import { toCSV } from "./csv";

describe("CSV", () => {
  it("يهرّب الفواصل والمعادلات ويبقي الأرقام", () => {
    expect(toCSV([{ a: "x,y", b: -5 }, { a: "=1+1" }])).toBe('a,b\r\n"x,y",-5\r\n\'=1+1,');
  });
});