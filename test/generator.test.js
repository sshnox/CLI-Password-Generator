/**
 * PassGen Test Suite (no external deps)
 */

"use strict";

const { generate, calcEntropy, rateStrength } = require("../lib/generator");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✔  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✖  ${name}`);
    console.error(`     ${err.message}`);
    failed++;
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || "Assertion failed");
}

function assertEqual(a, b, msg) {
  if (a !== b) throw new Error(msg || `Expected ${a} === ${b}`);
}

console.log("\n  PassGen Test Suite\n");

// ── Generator ──────────────────────────────────────────────────────────────
test("generates default password of length 16", () => {
  const { password } = generate();
  assertEqual(password.length, 16);
});

test("respects custom length", () => {
  const { password } = generate({ length: 32 });
  assertEqual(password.length, 32);
});

test("generates multiple passwords with count", () => {
  const results = generate({ count: 5 });
  assert(Array.isArray(results), "Should return an array");
  assertEqual(results.length, 5);
});

test("excludes symbols when symbols=false", () => {
  const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";
  for (let i = 0; i < 10; i++) {
    const { password } = generate({ symbols: false, length: 20 });
    assert(
      !password.split("").some((c) => symbols.includes(c)),
      "Should not contain symbols"
    );
  }
});

test("excludes numbers when numbers=false", () => {
  for (let i = 0; i < 10; i++) {
    const { password } = generate({ numbers: false, length: 20 });
    assert(!/\d/.test(password), "Should not contain digits");
  }
});

test("excludes uppercase when uppercase=false", () => {
  for (let i = 0; i < 10; i++) {
    const { password } = generate({ uppercase: false, length: 20 });
    assert(!/[A-Z]/.test(password), "Should not contain uppercase");
  }
});

test("excludes lowercase when lowercase=false", () => {
  for (let i = 0; i < 10; i++) {
    const { password } = generate({ lowercase: false, length: 20 });
    assert(!/[a-z]/.test(password), "Should not contain lowercase");
  }
});

test("uses custom charset", () => {
  const custom = "abc";
  const { password } = generate({ custom, length: 20 });
  assert(
    password.split("").every((c) => custom.includes(c)),
    "Should only use custom chars"
  );
});

test("no-ambiguous removes 0,O,1,l,I", () => {
  const ambiguous = "0O1lI";
  for (let i = 0; i < 20; i++) {
    const { password } = generate({ noAmbiguous: true, length: 20 });
    assert(
      !password.split("").some((c) => ambiguous.includes(c)),
      "Should not contain ambiguous chars"
    );
  }
});

test("throws on length < 4", () => {
  let threw = false;
  try { generate({ length: 3 }); } catch { threw = true; }
  assert(threw, "Should throw for length < 4");
});

test("throws when no charset selected", () => {
  let threw = false;
  try {
    generate({ lowercase: false, uppercase: false, numbers: false, symbols: false });
  } catch { threw = true; }
  assert(threw, "Should throw for empty charset");
});

test("passwords are unique (statistical)", () => {
  const results = generate({ count: 20, length: 16 });
  const unique = new Set(results.map((r) => r.password));
  assert(unique.size === 20, "All passwords should be unique");
});

// ── Entropy ────────────────────────────────────────────────────────────────
test("entropy calculation", () => {
  const e = calcEntropy(16, 26);
  assert(e > 0, "Entropy should be positive");
});

// ── Strength rating ────────────────────────────────────────────────────────
test("rates very weak passwords", () => {
  assertEqual(rateStrength(20).label, "Very Weak");
});
test("rates strong passwords", () => {
  assert(rateStrength(80).score >= 4, "80-bit entropy should be strong");
});

// ── Summary ────────────────────────────────────────────────────────────────
console.log(`\n  ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
