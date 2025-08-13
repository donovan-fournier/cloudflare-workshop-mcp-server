import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerChessTools } from "./chess";

export function registerAllTools(server: McpServer) {
	registerChessTools(server);
}
