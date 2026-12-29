import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://{accountName}.{environment}.com.br/api/do" });

export const server = createMcpServer({
  name: "vtex-vtex-do-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Vtex Do Api MCP Server
