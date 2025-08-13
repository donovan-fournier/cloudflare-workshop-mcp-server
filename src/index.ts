import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAllTools } from "./tools";

export class WorkshopMCP extends McpAgent<Env, Record<string, never>> {
	server = new McpServer({
		name: "Cloudflare Workshop MCP Server",
		version: "1.0.0",
	});

	async init() {
		// Register all tools using the tools directory
		registerAllTools(this.server);
	}
}

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext) {
		const url = new URL(request.url);

		if (url.pathname === "/sse" || url.pathname === "/sse/message") {
			return WorkshopMCP.serveSSE("/sse").fetch(request, env, ctx);
		}

		if (url.pathname === "/mcp") {
			return WorkshopMCP.serve("/mcp").fetch(request, env, ctx);
		}

		return new Response("Not found", { status: 404 });
	},
};
