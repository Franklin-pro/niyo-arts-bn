import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { artistAdminSchema } from "../src/validators/admin.validators.js";

describe("artist admin validation", () => {
  it("allows creating an artist without a medium", () => {
    const artist = artistAdminSchema.parse({
      slug: "artist-one",
      name: "Artist One",
      location: "Nairobi",
      bio: "An artist bio.",
    });

    assert.equal("medium" in artist, false);
  });
});
