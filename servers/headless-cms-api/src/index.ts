import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://{accountName}.myvtex.com" });

export const server = createMcpServer({
  name: "vtex-headless-cms-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Headless Cms Api MCP Server
