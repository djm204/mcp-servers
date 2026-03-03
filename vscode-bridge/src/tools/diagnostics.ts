import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execShell, textResult } from "../utils/vscode-cli.js";

export function registerDiagnosticsTools(server: McpServer) {
  server.registerTool("search_workspace", {
    title: "Search Workspace",
    description:
      "Search for text or regex patterns across files in a workspace directory. Uses ripgrep (rg) if available, falls back to grep.",
    inputSchema: {
      pattern: z.string().describe("Search pattern (supports regex)"),
      directory: z.string().describe("Absolute path to the directory to search in"),
      glob: z.string().optional().describe("File glob filter (e.g. '*.ts', '**/*.py')"),
      caseSensitive: z.boolean().default(true).describe("Case-sensitive search"),
      maxResults: z.number().int().default(50).describe("Maximum number of results to return"),
    },
  }, async ({ pattern, directory, glob, caseSensitive, maxResults }) => {
    try {
      // Try ripgrep first, fall back to grep
      const caseFlag = caseSensitive ? "" : "-i";
      const globFlag = glob ? `--glob '${glob}'` : "";
      const maxFlag = `--max-count ${maxResults}`;

      let command: string;
      try {
        await execShell("which rg", { timeout: 3000 });
        command = `rg ${caseFlag} ${maxFlag} ${globFlag} --no-heading --line-number -- ${JSON.stringify(pattern)} ${JSON.stringify(directory)}`;
      } catch {
        const grepGlob = glob ? `--include='${glob}'` : "";
        command = `grep -rn ${caseFlag} ${grepGlob} -m ${maxResults} -- ${JSON.stringify(pattern)} ${JSON.stringify(directory)}`;
      }

      const { stdout } = await execShell(command, { timeout: 30_000 });
      return textResult(stdout || "No matches found.");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("exit code 1") || msg.includes("No matches")) {
        return textResult("No matches found.");
      }
      return textResult(`Search failed: ${msg}`, true);
    }
  });

  server.registerTool("get_vscode_status", {
    title: "Get VSCode Status",
    description: "Get VSCode status information including open windows, extensions, and process details.",
    inputSchema: {},
  }, async () => {
    try {
      const { stdout } = await execShell("code --status", { timeout: 10_000 });
      return textResult(stdout || "No status info available.");
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });
}
