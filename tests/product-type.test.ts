import { describe, expect, test } from "bun:test";
import type { Product } from "../src/product-utils.ts";

describe("Product type", () => {
  test("accepts a numeric price", () => {
    const product: Product = { id: 1, name: "Keyboard", price: 150000 };

    expect(product.price).toBe(150000);
  });
});

const invalidProduct: Product = {
  id: 1,
  name: "Keyboard",
  // @ts-expect-error Product.price must be a number.
  price: "150000",
};

void invalidProduct;
