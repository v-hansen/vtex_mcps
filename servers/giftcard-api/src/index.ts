import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://{accountName}.{environment}.com.br/api" });

export const server = createMcpServer({
  name: "vtex-gift-card-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Gift Card Api MCP Server
