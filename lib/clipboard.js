/**
 * Cross-platform clipboard utility
 */

const { execSync, spawnSync } = require("child_process");
const os = require("os");

/**
 * Copy text to the system clipboard.
 * Returns true on success, false if clipboard is unavailable.
 */
function copyToClipboard(text) {
  const platform = os.platform();

  try {
    if (platform === "darwin") {
      // macOS
      const result = spawnSync("pbcopy", { input: text });
      return result.status === 0;
    } else if (platform === "win32") {
      // Windows
      const result = spawnSync("clip", { input: text, shell: true });
      return result.status === 0;
    } else {
      // Linux — try xclip, xsel, wl-copy in order
      const tools = [
        { cmd: "xclip", args: ["-selection", "clipboard"] },
        { cmd: "xsel", args: ["--clipboard", "--input"] },
        { cmd: "wl-copy", args: [] },
      ];

      for (const tool of tools) {
        try {
          execSync(`which ${tool.cmd}`, { stdio: "ignore" });
          const result = spawnSync(tool.cmd, tool.args, { input: text });
          if (result.status === 0) return true;
        } catch {
          continue;
        }
      }

      return false;
    }
  } catch {
    return false;
  }
}

module.exports = { copyToClipboard };
