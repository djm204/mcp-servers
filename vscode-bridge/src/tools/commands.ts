import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { executeVSCodeCommand, textResult } from "../utils/vscode-cli.js";

export function registerCommandTools(server: McpServer) {
  server.registerTool("execute_vscode_command", {
    title: "Execute VSCode Command",
    description:
      "Execute an internal VSCode command by its command ID. " +
      "Use this to trigger any editor action — open panels, focus views, toggle settings, etc. " +
      "Find command IDs via Keyboard Shortcuts (Ctrl+K Ctrl+S) > right-click > Copy Command ID.",
    inputSchema: {
      commandId: z
        .string()
        .describe(
          "The VSCode command ID (e.g. 'workbench.action.closeAllEditors', 'claude-code.focus', 'workbench.action.findInFiles')"
        ),
    },
  }, async ({ commandId }) => {
    try {
      await executeVSCodeCommand(commandId);
      return textResult(`Successfully triggered: ${commandId}`);
    } catch (error) {
      return textResult(
        `Failed to execute command '${commandId}': ${error instanceof Error ? error.message : String(error)}`,
        true
      );
    }
  });
}
