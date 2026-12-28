import { execFile } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { deviceMessage, portfolioOrigin } from "../shared/device.js";

export async function deviceAuthorization(url, data) {
  if (
    process.platform !== "win32" ||
    url.href !== portfolioOrigin + "/api/content"
  )
    throw Error(
      "The Windows pairing is restricted to the production portfolio.",
    );
  const time = Date.now();
  const nonce = randomUUID();
  const digest = createHash("sha256")
    .update(deviceMessage(time, nonce, data))
    .digest("base64");
  const shell = join(
    process.env.SystemRoot || "C:/Windows",
    "System32/WindowsPowerShell/v1.0/powershell.exe",
  );
  const { stdout } = await promisify(execFile)(
    shell,
    [
      "-NoProfile",
      "-NonInteractive",
      "-File",
      fileURLToPath(new URL("./windows-device.ps1", import.meta.url)),
      "-Digest",
      digest,
    ],
    { windowsHide: true, timeout: 8000 },
  );
  const signature = Buffer.from(stdout.trim(), "base64");
  if (signature.length !== 64) throw Error("Missing Windows pairing.");
  return `PortfolioDevice ${time}.${nonce}.${signature.toString("base64url")}`;
}
