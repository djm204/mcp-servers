#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { registerCommandTools } from "./tools/commands.js";
import { registerEditorTools } from "./tools/editor.js";
import { registerDiagnosticsTools } from "./tools/diagnostics.js";
import { registerTerminalTools } from "./tools/terminal.js";
import { registerWorkspaceTools } from "./tools/workspace.js";
import { registerGitTools } from "./tools/git.js";

const server = new McpServer(
  {
    name: "vscode-bridge",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: { listChanged: true },
    },
  }
);

// Register all tool groups
registerCommandTools(server);
registerEditorTools(server);
registerDiagnosticsTools(server);
registerTerminalTools(server);
registerWorkspaceTools(server);
registerGitTools(server);

// Connect via stdio transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Log to stderr (stdout is reserved for MCP protocol)
  console.error("[vscode-bridge] MCP server running on stdio");
}

main().catch((error) => {
  console.error("[vscode-bridge] Fatal error:", error);
  process.exit(1);
});
