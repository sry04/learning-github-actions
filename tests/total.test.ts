import { describe, expect, test } from "bun:test";
import { total } from "../src/math.ts";

describe("total", () => {
  test("multiplies price by quantity", () => {
    expect(total(150000, 2)).toBe(300000);
  });

  test("returns zero when either value is zero", () => {
    expect(total(150000, 0)).toBe(0);
    expect(total(0, 2)).toBe(0);
  });
});
