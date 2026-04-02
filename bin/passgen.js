#!/usr/bin/env node

"use strict";

const { generate } = require("../lib/generator");
const { copyToClipboard } = require("../lib/clipboard");

// ─── ANSI colours ────────────────────────────────────────────────────────────
const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  bgBlack: "\x1b[40m",
};

const NO_COLOR = process.env.NO_COLOR || !process.stdout.isTTY;
const col = (code, str) => (NO_COLOR ? str : `${code}${str}${c.reset}`);

// ─── Banner ───────────────────────────────────────────────────────────────────
function banner() {
  console.log(
    col(
      c.cyan + c.bold,
      `
  ██████╗  █████╗ ███████╗███████╗ ██████╗ ███████╗███╗   ██╗
  ██╔══██╗██╔══██╗██╔════╝██╔════╝██╔════╝ ██╔════╝████╗  ██║
  ██████╔╝███████║███████╗███████╗██║  ███╗█████╗  ██╔██╗ ██║
  ██╔═══╝ ██╔══██║╚════██║╚════██║██║   ██║██╔══╝  ██║╚██╗██║
  ██║     ██║  ██║███████║███████║╚██████╔╝███████╗██║ ╚████║
  ╚═╝     ╚═╝  ╚═╝╚══════╝╚══════╝ ╚═════╝ ╚══════╝╚═╝  ╚═══╝`
    )
  );
  console.log(
    col(c.dim, "  Secure CLI Password Generator  ·  cryptographically safe\n")
  );
}

// ─── Help ─────────────────────────────────────────────────────────────────────
function help() {
  banner();
  console.log(`${col(c.bold + c.white, "USAGE")}
  passgen [options]

${col(c.bold + c.white, "OPTIONS")}
  ${col(c.cyan, "-l, --length <n>")}        Password length          ${col(c.dim, "[default: 16]")}
  ${col(c.cyan, "-c, --count <n>")}         Number of passwords      ${col(c.dim, "[default: 1]")}
  ${col(c.cyan, "--no-symbols")}            Exclude symbols
  ${col(c.cyan, "--no-numbers")}            Exclude numbers
  ${col(c.cyan, "--no-uppercase")}          Exclude uppercase letters
  ${col(c.cyan, "--no-lowercase")}          Exclude lowercase letters
  ${col(c.cyan, "--no-ambiguous")}          Exclude ambiguous chars  ${col(c.dim, "[0O1lI]")}
  ${col(c.cyan, "--custom <chars>")}        Use a custom character set
  ${col(c.cyan, "--no-copy")}               Skip clipboard copy
  ${col(c.cyan, "--output <file>")}         Append password(s) to file
  ${col(c.cyan, "-q, --quiet")}             Only print the password
  ${col(c.cyan, "-h, --help")}              Show this help
  ${col(c.cyan, "-v, --version")}           Show version

${col(c.bold + c.white, "EXAMPLES")}
  passgen
  passgen -l 32 --no-symbols
  passgen -l 20 -c 5
  passgen --no-ambiguous --no-symbols -l 12
  passgen --custom "abc123!@#" -l 8
  passgen -l 64 --no-copy --output passwords.txt
`);
}

// ─── Argument parser ──────────────────────────────────────────────────────────
function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = {
    length: 16,
    count: 1,
    symbols: true,
    numbers: true,
    uppercase: true,
    lowercase: true,
    noAmbiguous: false,
    custom: null,
    copy: true,
    output: null,
    quiet: false,
  };

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const next = () => {
      if (!args[i + 1] || args[i + 1].startsWith("-"))
        throw new Error(`Missing value for ${a}`);
      return args[++i];
    };

    switch (a) {
      case "-h":
      case "--help":
        help();
        process.exit(0);
        break;
      case "-v":
      case "--version": {
        const pkg = require("../package.json");
        console.log(pkg.version);
        process.exit(0);
        break;
      }
      case "-l":
      case "--length":
        opts.length = parseInt(next(), 10);
        break;
      case "-c":
      case "--count":
        opts.count = parseInt(next(), 10);
        break;
      case "--no-symbols":
        opts.symbols = false;
        break;
      case "--no-numbers":
        opts.numbers = false;
        break;
      case "--no-uppercase":
        opts.uppercase = false;
        break;
      case "--no-lowercase":
        opts.lowercase = false;
        break;
      case "--no-ambiguous":
        opts.noAmbiguous = true;
        break;
      case "--custom":
        opts.custom = next();
        break;
      case "--no-copy":
        opts.copy = false;
        break;
      case "--output":
        opts.output = next();
        break;
      case "-q":
      case "--quiet":
        opts.quiet = true;
        break;
      default:
        throw new Error(`Unknown option: ${a}`);
    }
  }

  if (isNaN(opts.length) || opts.length < 4 || opts.length > 512)
    throw new Error("Length must be an integer between 4 and 512.");
  if (isNaN(opts.count) || opts.count < 1 || opts.count > 100)
    throw new Error("Count must be between 1 and 100.");

  return opts;
}

// ─── Strength bar ─────────────────────────────────────────────────────────────
function strengthBar(score) {
  const filled = "█".repeat(score);
  const empty = "░".repeat(5 - score);
  const colors = [c.red, c.red, c.yellow, c.cyan, c.green, c.green];
  return col(colors[score], filled) + col(c.dim, empty);
}

// ─── Print result ─────────────────────────────────────────────────────────────
function printResult(result, index, total, quiet) {
  if (quiet) {
    console.log(result.password);
    return;
  }

  if (total > 1) {
    console.log(col(c.dim, `  ── Password ${index + 1} of ${total} ──`));
  }

  console.log(`\n  ${col(c.bold + c.white + c.bgBlack, ` ${result.password} `)}\n`);
  console.log(
    `  ${col(c.dim, "Strength  ")} ${strengthBar(result.strength.score)}  ${col(
      c[result.strength.color] + c.bold,
      result.strength.label
    )}`
  );
  console.log(
    `  ${col(c.dim, "Entropy   ")} ${col(c.white, result.entropy + " bits")}`
  );
  console.log(
    `  ${col(c.dim, "Length    ")} ${col(c.white, result.length + " characters")}`
  );
  console.log();
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv);
  } catch (err) {
    console.error(col(c.red, `\n  ✖  ${err.message}\n`));
    console.error(col(c.dim, '  Run passgen --help for usage.\n'));
    process.exit(1);
  }

  if (!opts.quiet) banner();

  let results;
  try {
    results = generate({
      length: opts.length,
      count: opts.count,
      symbols: opts.symbols,
      numbers: opts.numbers,
      uppercase: opts.uppercase,
      lowercase: opts.lowercase,
      noAmbiguous: opts.noAmbiguous,
      custom: opts.custom,
    });
  } catch (err) {
    console.error(col(c.red, `\n  ✖  ${err.message}\n`));
    process.exit(1);
  }

  const list = Array.isArray(results) ? results : [results];

  list.forEach((r, i) => printResult(r, i, list.length, opts.quiet));

  // ── Clipboard ──
  if (opts.copy) {
    const textToCopy = list.map((r) => r.password).join("\n");
    const ok = copyToClipboard(textToCopy);
    if (!opts.quiet) {
      if (ok) {
        console.log(
          col(c.green, `  ✔  Copied to clipboard`)
        );
      } else {
        console.log(
          col(
            c.yellow,
            "  ⚠  Clipboard unavailable (install xclip/xsel on Linux)"
          )
        );
      }
    }
  }

  // ── File output ──
  if (opts.output) {
    const fs = require("fs");
    const lines =
      list.map((r) => r.password).join("\n") + "\n";
    fs.appendFileSync(opts.output, lines, "utf8");
    if (!opts.quiet) {
      console.log(col(c.cyan, `\n  ✔  Saved to ${opts.output}`));
    }
  }

  if (!opts.quiet) console.log();
}

main();
