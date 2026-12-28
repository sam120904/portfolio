export const portfolioOrigin = "https://portfolio-nu-three-31.vercel.app";

// The client and server bind each proof to one specific MCP request.
export function deviceMessage(time, nonce, data) {
  return JSON.stringify([
    "portfolio-mcp-v1",
    "POST",
    portfolioOrigin + "/api/content",
    time,
    nonce,
    { action: "mcp", data },
  ]);
}
