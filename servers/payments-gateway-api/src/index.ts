import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://{accountName}.vtexpayments.com.br" });

export const server = createMcpServer({
  name: "vtex-payments-gateway-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Payments Gateway Api MCP Server
