import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://api.vtex.com/{accountName}" });

export const server = createMcpServer({
  name: "vtex-suggestions-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Suggestions Api MCP Server
