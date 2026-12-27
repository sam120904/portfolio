import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { tools } from "../shared/tools.js";
const { PORTFOLIO_TOKEN: token, PORTFOLIO_URL: origin } = process.env;
if (!token || !origin)
  throw Error("Set PORTFOLIO_URL and PORTFOLIO_TOKEN. See SETUP.md.");
const url = new URL("/api/content", origin);
if (url.protocol !== "https:" && url.hostname !== "127.0.0.1")
  throw Error("HTTPS required.");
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
      try {
        const r = await fetch(url, {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(15000),
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({ action: "mcp", data: { tool, args } }),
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
