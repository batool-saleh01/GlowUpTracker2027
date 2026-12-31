import { describe, expect, it } from "vitest";
import { hashPin, isPin } from "./pin";

describe("رمز القفل", () => {
  it("ستة أرقام فقط", () => {
    expect(isPin("012345")).toBe(true);
    expect(isPin("12345")).toBe(false);
    expect(isPin("12345a")).toBe(false);
  });
  it("البصمة ثابتة وتتغير بالملح", async () => {
    expect(await hashPin("123456", "a")).toBe(await hashPin("123456", "a"));
    expect(await hashPin("123456", "a")).not.toBe(await hashPin("123456", "b"));
  });
});