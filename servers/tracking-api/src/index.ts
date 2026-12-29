import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://api.vtextracking.com/receiver" });

export const server = createMcpServer({
  name: "vtex-tracking-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Tracking Api MCP Server
