import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://app.io.vtex.com" });

export const server = createMcpServer({
  name: "vtex-shipping-network-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Shipping Network Api MCP Server
