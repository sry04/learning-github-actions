import { describe, expect, test } from "bun:test";
import { parseProductId } from "../src/product-utils.ts";

describe("parseProductId", () => {
  test("returns the ID for a valid product path", () => {
    expect(parseProductId("/api/products/42", "/api/products/")).toBe(42);
  });

  test("returns null when the path does not use the expected prefix", () => {
    expect(parseProductId("/products/42", "/api/products/")).toBeNull();
  });

  test("returns null for zero or non-numeric IDs", () => {
    expect(parseProductId("/api/products/0", "/api/products/")).toBeNull();
    expect(parseProductId("/api/products/abc", "/api/products/")).toBeNull();
  });

  test("returns null for unsafe integer IDs", () => {
    expect(
      parseProductId("/api/products/9007199254740992", "/api/products/"),
    ).toBeNull();
  });
});
