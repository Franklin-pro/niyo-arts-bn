import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { productAdminSchema } from "../src/validators/admin.validators.js";

describe("product admin validation", () => {
  it("allows creating a product without a category", () => {
    const product = productAdminSchema.parse({
      slug: "example-artwork",
      title: "Example Artwork",
      artistId: "00000000-0000-4000-8000-000000000000",
      medium: "Painting",
      price: 120,
      currency: "USD",
      images: { front: "https://images.example.com/artwork.jpg" },
      description: "Artwork description.",
    });

    assert.equal("category" in product, false);
  });
});
