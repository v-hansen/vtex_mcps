#!/usr/bin/env node
import { parseArgs } from "node:util";
import { createMcpServer, loadConfig, createHttpClient } from "@vtex-mcp/shared";
import { tools } from "./tools.js";

const { values } = parseArgs({
  options: {
    transport: { type: "string", default: "stdio" },
    port: { type: "string", default: "3000" },
  },
});

const config = loadConfig();
const httpClient = createHttpClient(config, { serverUrl: "https://sp.vtex.com/event-api/v1/{accountName}" });
const server = createMcpServer({
  name: "vtex-intelligent-search-events-api-mcp",
  version: "1.0.0",
  tools: tools(httpClient),
});

if (values.transport === "http") {
  server.startHttp({ port: parseInt(values.port!, 10) });
} else {
  server.startStdio();
}
