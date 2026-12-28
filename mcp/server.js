import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { tools } from "../shared/tools.js";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import { deviceAuthorization } from "./device.js";
const { PORTFOLIO_TOKEN, PORTFOLIO_URL: origin } = process.env;
if (!origin) throw Error("Set PORTFOLIO_URL. See SETUP.md.");
const url = new URL("/api/content", origin);
if (
  url.protocol !== "https:" &&
  !(url.protocol === "http:" && url.hostname === "127.0.0.1")
)
  throw Error("HTTPS required.");
// Discover tools without a credential. Read a fresh grant for each call so
// rotation works even while the desktop app and MCP process stay open.
async function assistantKey() {
  if (process.env.PORTFOLIO_WINDOWS_KEY !== "1") return PORTFOLIO_TOKEN;
  if (
    process.platform !== "win32" ||
    url.origin !== "https://portfolio-nu-three-31.vercel.app"
  )
    return;
  const shell = join(
    process.env.SystemRoot || "C:/Windows",
    "System32/WindowsPowerShell/v1.0/powershell.exe",
  );
  const { stdout } = await promisify(execFile)(
    shell,
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `$ErrorActionPreference='Stop'
     Import-Module "$PSHOME/Modules/Microsoft.PowerShell.Security/Microsoft.PowerShell.Security.psd1"
     $file=Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'PortfolioStudio/portfolio-nu-three-31.key'
     if (Test-Path -LiteralPath $file -PathType Leaf) {
       $key=ConvertTo-SecureString -String ([IO.File]::ReadAllText($file))
       try { [System.Management.Automation.PSCredential]::new('portfolio',$key).GetNetworkCredential().Password }
       finally { $key.Dispose() }
     }`,
    ],
    { windowsHide: true, timeout: 5000 },
  );
  return stdout.trim();
}
const server = new McpServer({ name: "portfolio-studio", version: "1.0.0" });
for (const [tool, inputSchema] of Object.entries(tools)) {
  const destructive = [
    "delete_project",
    "update_resume",
    "update_skills",
    "update_experience",
    "update_education",
  ].includes(tool);
  server.registerTool(
    tool,
    {
      inputSchema,
      description:
        tool.replaceAll("_", " ") +
        ". Works on the private draft. Read first for revision." +
        (destructive
          ? " Obtain explicit approval. This replaces or removes data."
          : ""),
      annotations: {
        readOnlyHint: !inputSchema.revision,
        destructiveHint: destructive,
      },
    },
    async (args) => {
      const data = { tool, args };
      const paired = process.env.PORTFOLIO_WINDOWS_DEVICE === "1";
      const token = paired ? null : await assistantKey().catch(() => null);
      const authorization = paired
        ? await deviceAuthorization(url, data).catch(() => null)
        : /^lab_[0-9a-f]{64}$/.test(token || "")
          ? "Bearer " + token
          : null;
      if (!authorization) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: paired
                ? "Check your Windows account. Run npm run mcp:pair and confirm the public code under /admin → Assistant."
                : "Connect with a temporary key under /admin → Assistant. Never paste credentials in chat.",
            },
          ],
        };
      }
      try {
        const r = await fetch(url, {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(15000),
          headers: {
            "Content-Type": "application/json",
            Authorization: authorization,
          },
          body: JSON.stringify({ action: "mcp", data }),
        });
        const result = await r.json();
        return {
          isError: !r.ok,
          content: [{ type: "text", text: JSON.stringify(result) }],
        };
      } catch {
        return {
          isError: true,
          content: [{ type: "text", text: "Portfolio service unavailable." }],
        };
      }
    },
  );
}
await server.connect(new StdioServerTransport());
