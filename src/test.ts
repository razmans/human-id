import { describe, it } from "node:test";
import assert from "node:assert";
import { friendlyId, uniqueId, generatePool } from "./index.js";
import { ADJECTIVES, NOUNS } from "./words.js";

describe("friendlyId", () => {
  it("returns a string with three parts by default", () => {
    const id = friendlyId();
    const parts = id.split("-");
    assert.strictEqual(parts.length, 3);
  });

  it("uses custom separator", () => {
    const id = friendlyId({ separator: "_" });
    assert.ok(id.includes("_"));
    assert.ok(!id.includes("-"));
  });

  it("capitalizes words when requested", () => {
    const id = friendlyId({ capitalize: true });
    const parts = id.split("-");
    for (const part of parts.slice(0, 2)) {
      assert.strictEqual(part[0], part[0].toUpperCase());
    }
  });

  it("omits adjective when addAdjective is false", () => {
    const id = friendlyId({ addAdjective: false });
    const parts = id.split("-");
    assert.strictEqual(parts.length, 2);
  });

  it("omits noun when addNoun is false", () => {
    const id = friendlyId({ addNoun: false });
    const parts = id.split("-");
    assert.strictEqual(parts.length, 2);
  });

  it("omits number when addNumber is false", () => {
    const id = friendlyId({ addNumber: false });
    const parts = id.split("-");
    assert.strictEqual(parts.length, 2);
    assert.ok(isNaN(Number(parts[1])));
  });

  it("uses forced adjective and noun", () => {
    const id = friendlyId({ adjective: "happy", noun: "puppy" });
    assert.ok(id.startsWith("happy-puppy"));
  });

  it("respects number range", () => {
    for (let i = 0; i < 50; i++) {
      const id = friendlyId({ minNumber: 10, maxNumber: 20 });
      const num = parseInt(id.split("-").pop()!, 10);
      assert.ok(num >= 10 && num <= 20, `Expected 10-20, got ${num}`);
    }
  });

  it("generates different IDs across calls", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 20; i++) {
      ids.add(friendlyId());
    }
    assert.ok(ids.size > 15, "Expected mostly unique IDs");
  });
});

describe("uniqueId", () => {
  it("includes timestamp by default", () => {
    const id = uniqueId();
    const parts = id.split("-");
    assert.ok(parts.length >= 4);
  });

  it("works without timestamp", () => {
    const id = uniqueId({ includeTimestamp: false });
    assert.strictEqual(id.split("-").length, 3);
  });
});

describe("generatePool", () => {
  it("returns requested count of unique IDs", () => {
    const pool = generatePool(10);
    assert.strictEqual(pool.length, 10);
    assert.strictEqual(new Set(pool).size, 10);
  });

  it("throws if uniqueness is impossible", () => {
    assert.throws(() =>
      generatePool(50, { adjective: "red", noun: "fox", maxNumber: 2 }),
    );
  });
});

describe("word lists", () => {
  it("has adjectives", () => {
    assert.ok(ADJECTIVES.length > 50);
  });

  it("has nouns", () => {
    assert.ok(NOUNS.length > 50);
  });
});
