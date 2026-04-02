# 🔐 PassGen CLI

> A cryptographically secure CLI password generator with clipboard support, entropy scoring, and rich terminal output.

![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue) ![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-orange)

---

## Features

- ✅ **Cryptographically secure** — uses Node's `crypto` module (no `Math.random`)
- ✅ **Clipboard auto-copy** — macOS, Windows, and Linux (xclip / xsel / wl-copy)
- ✅ **Entropy display** — shows bits of entropy and a strength rating
- ✅ **Batch generation** — generate multiple passwords at once
- ✅ **Highly configurable** — toggle symbols, numbers, case, ambiguous chars
- ✅ **Custom charsets** — bring your own character set
- ✅ **File output** — append passwords to a file
- ✅ **Zero dependencies** — pure Node.js stdlib only

---

## Quick Start

### Run without installing

```bash
npx passgen-cli
```

### Install globally

```bash
npm install -g passgen-cli
passgen
```

### Clone & run locally

```bash
git clone https://github.com/YOUR_USERNAME/passgen-cli.git
cd passgen-cli
npm link        # makes `passgen` available globally
passgen --help
```

---

## Usage

```
passgen [options]
```

| Option | Description | Default |
|---|---|---|
| `-l, --length <n>` | Password length | `16` |
| `-c, --count <n>` | Number of passwords to generate | `1` |
| `--no-symbols` | Exclude symbols `!@#$%...` | symbols on |
| `--no-numbers` | Exclude digits `0-9` | numbers on |
| `--no-uppercase` | Exclude uppercase `A-Z` | uppercase on |
| `--no-lowercase` | Exclude lowercase `a-z` | lowercase on |
| `--no-ambiguous` | Exclude ambiguous chars `0O1lI` | off |
| `--custom <chars>` | Use a custom character set | — |
| `--no-copy` | Skip clipboard copy | copies by default |
| `--output <file>` | Append password(s) to a file | — |
| `-q, --quiet` | Print password only (no UI) | off |
| `-h, --help` | Show help | — |
| `-v, --version` | Show version | — |

---

## Examples

```bash
# Default 16-char password (all charsets, copies to clipboard)
passgen

# 32-char password, no symbols
passgen -l 32 --no-symbols

# 5 passwords, 20 chars each
passgen -l 20 -c 5

# No ambiguous characters (great for handwriting)
passgen --no-ambiguous

# Custom charset
passgen --custom "abc123!@#" -l 8

# Save 10 passwords to a file, skip clipboard
passgen -l 24 -c 10 --no-copy --output passwords.txt

# Quiet mode (pipe-friendly)
passgen -q | pbcopy
```

---

## How It Works

PassGen uses Node.js's `crypto.randomBytes()` to generate unbiased random indices via rejection sampling — no modulo bias. Each password also guarantees at least one character from every enabled charset before shuffling (Fisher-Yates with crypto randomness).

**Entropy formula:** `bits = length × log₂(charsetSize)`

| Entropy | Strength |
|---|---|
| < 28 bits | Very Weak |
| 28–35 bits | Weak |
| 36–59 bits | Reasonable |
| 60–127 bits | Strong |
| ≥ 128 bits | Very Strong |

---

## Running Tests

```bash
npm test
```

---

## Linux Clipboard

On Linux, PassGen auto-detects the clipboard tool in this order:

1. `xclip` — `sudo apt install xclip`
2. `xsel` — `sudo apt install xsel`
3. `wl-copy` — for Wayland: `sudo apt install wl-clipboard`

---

## License

MIT © 2024
