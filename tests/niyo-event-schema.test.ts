import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { niyoEventSchema } from "../src/validators/admin.validators.js";

const validEvent = {
  title: "Community Art Day",
  date: "2026-12-05",
  location: "Kigali Cultural Centre",
  description: "A day of art and music.",
  imageUrl: "https://images.example.com/event.jpg",
};

describe("niyoEventSchema", () => {
  it("accepts the payload the foundation event form sends", () => {
    const input = niyoEventSchema.parse(validEvent);
    assert.equal(input.date, "2026-12-05");
    assert.equal(input.location, "Kigali Cultural Centre");
  });

  it("rejects a missing date or location", () => {
    const { date: _date, ...noDate } = validEvent;
    const { location: _location, ...noLocation } = validEvent;
    assert.throws(() => niyoEventSchema.parse(noDate));
    assert.throws(() => niyoEventSchema.parse(noLocation));
  });

  it("still rejects keys it does not know about", () => {
    assert.throws(() => niyoEventSchema.parse({ ...validEvent, price: 10 }));
  });
});
