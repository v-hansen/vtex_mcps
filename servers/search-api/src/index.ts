import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://{accountName}.{environment}.com.br/api/io/_v/api/intelligent-search" });

export const server = createMcpServer({
  name: "vtex-search-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

// VTEX Search Api MCP Server
