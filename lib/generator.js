/**
 * PassGen - Secure Password Generator Library
 */

const crypto = require("crypto");

const CHARSETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  ambiguous: "0O1lI",
};

/**
 * Generate a cryptographically secure random integer in [0, max)
 */
function secureRandInt(max) {
  const bytesNeeded = Math.ceil(Math.log2(max) / 8) + 1;
  const maxValid = Math.floor(256 ** bytesNeeded / max) * max;
  let val;
  do {
    val = parseInt(crypto.randomBytes(bytesNeeded).toString("hex"), 16);
  } while (val >= maxValid);
  return val % max;
}

/**
 * Shuffle an array in place using Fisher-Yates with crypto randomness
 */
function secureShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Calculate password entropy in bits
 */
function calcEntropy(length, charsetSize) {
  return Math.floor(length * Math.log2(charsetSize));
}

/**
 * Rate password strength based on entropy
 */
function rateStrength(entropy) {
  if (entropy < 28) return { label: "Very Weak", color: "red", score: 1 };
  if (entropy < 36) return { label: "Weak", color: "yellow", score: 2 };
  if (entropy < 60) return { label: "Reasonable", color: "cyan", score: 3 };
  if (entropy < 128) return { label: "Strong", color: "green", score: 4 };
  return { label: "Very Strong", color: "green", score: 5 };
}

/**
 * Generate a secure password
 * @param {Object} opts
 * @param {number}  opts.length       - Password length (default 16)
 * @param {boolean} opts.numbers      - Include numbers (default true)
 * @param {boolean} opts.symbols      - Include symbols (default true)
 * @param {boolean} opts.uppercase    - Include uppercase (default true)
 * @param {boolean} opts.lowercase    - Include lowercase (default true)
 * @param {boolean} opts.noAmbiguous  - Exclude ambiguous chars (default false)
 * @param {string}  opts.custom       - Custom charset (overrides all above)
 * @param {number}  opts.count        - Number of passwords to generate (default 1)
 */
function generate(opts = {}) {
  const options = {
    length: 16,
    numbers: true,
    symbols: true,
    uppercase: true,
    lowercase: true,
    noAmbiguous: false,
    custom: null,
    count: 1,
    ...opts,
  };

  if (options.length < 4 || options.length > 512) {
    throw new Error("Length must be between 4 and 512.");
  }

  let charset = options.custom || "";

  if (!options.custom) {
    if (options.lowercase) charset += CHARSETS.lowercase;
    if (options.uppercase) charset += CHARSETS.uppercase;
    if (options.numbers) charset += CHARSETS.numbers;
    if (options.symbols) charset += CHARSETS.symbols;
  }

  if (options.noAmbiguous && !options.custom) {
    charset = charset
      .split("")
      .filter((c) => !CHARSETS.ambiguous.includes(c))
      .join("");
  }

  if (charset.length === 0) {
    throw new Error(
      "No character set selected. Enable at least one character type."
    );
  }

  const passwords = [];

  for (let p = 0; p < options.count; p++) {
    // Ensure at least one char from each required set
    const required = [];
    if (!options.custom) {
      const filtered = (s) =>
        options.noAmbiguous
          ? s.split("").filter((ch) => !CHARSETS.ambiguous.includes(ch)).join("")
          : s;

      const lc = filtered(CHARSETS.lowercase);
      const uc = filtered(CHARSETS.uppercase);
      const nu = filtered(CHARSETS.numbers);
      const sy = filtered(CHARSETS.symbols);

      if (options.lowercase && lc.length)
        required.push(lc[secureRandInt(lc.length)]);
      if (options.uppercase && uc.length)
        required.push(uc[secureRandInt(uc.length)]);
      if (options.numbers && nu.length)
        required.push(nu[secureRandInt(nu.length)]);
      if (options.symbols && sy.length)
        required.push(sy[secureRandInt(sy.length)]);
    }

    const remaining = options.length - required.length;
    const chars = required.slice(0, options.length);

    for (let i = 0; i < Math.max(0, remaining); i++) {
      chars.push(charset[secureRandInt(charset.length)]);
    }

    secureShuffle(chars);
    const password = chars.join("");
    const entropy = calcEntropy(options.length, charset.length);
    const strength = rateStrength(entropy);

    passwords.push({ password, entropy, strength, length: password.length });
  }

  return options.count === 1 ? passwords[0] : passwords;
}

module.exports = { generate, calcEntropy, rateStrength, CHARSETS };
