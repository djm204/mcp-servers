import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execShell, textResult } from "../utils/vscode-cli.js";

export function registerTerminalTools(server: McpServer) {
  server.registerTool("run_command", {
    title: "Run Shell Command",
    description:
      "Execute a shell command and return its output. " +
      "Runs in a subprocess (not inside a VSCode terminal). " +
      "Use for commands that produce text output.",
    inputSchema: {
      command: z.string().describe("The shell command to execute"),
      cwd: z.string().optional().describe("Working directory (absolute path)"),
      timeout: z
        .number()
        .int()
        .min(1000)
        .max(300_000)
        .default(30_000)
        .describe("Timeout in milliseconds (default: 30s, max: 5min)"),
    },
  }, async ({ command, cwd, timeout }) => {
    try {
      const { stdout, stderr } = await execShell(command, { cwd, timeout });
      let result = "";
      if (stdout) result += stdout;
      if (stderr) result += (result ? "\n\n--- stderr ---\n" : "") + stderr;
      return textResult(result || "(no output)");
    } catch (error) {
      return textResult(
        `Command failed: ${error instanceof Error ? error.message : String(error)}`,
        true
      );
    }
  });

  server.registerTool("get_running_processes", {
    title: "Get Running Processes",
    description: "List running processes, optionally filtered by name.",
    inputSchema: {
      filter: z
        .string()
        .optional()
        .describe("Filter processes by name (grep pattern)"),
    },
  }, async ({ filter }) => {
    try {
      const cmd = filter
        ? `ps aux | head -1; ps aux | grep -i ${JSON.stringify(filter)} | grep -v grep`
        : "ps aux --sort=-%mem | head -20";
      const { stdout } = await execShell(cmd, { timeout: 5000 });
      return textResult(stdout || "No processes found.");
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });
}
