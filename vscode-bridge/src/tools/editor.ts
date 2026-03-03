import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execShell, textResult, jsonResult } from "../utils/vscode-cli.js";
import { readFile } from "fs/promises";
import { existsSync } from "fs";

export function registerEditorTools(server: McpServer) {
  server.registerTool("open_file", {
    title: "Open File",
    description: "Open a file in the VSCode editor.",
    inputSchema: {
      filePath: z.string().describe("Absolute path to the file to open"),
    },
  }, async ({ filePath }) => {
    try {
      await execShell(`code ${JSON.stringify(filePath)}`);
      return textResult(`Opened: ${filePath}`);
    } catch (error) {
      return textResult(`Failed to open file: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("go_to_line", {
    title: "Go To Line",
    description: "Open a file in VSCode at a specific line and column.",
    inputSchema: {
      filePath: z.string().describe("Absolute path to the file"),
      line: z.number().int().min(1).describe("Line number (1-based)"),
      column: z.number().int().min(1).default(1).describe("Column number (1-based)"),
    },
  }, async ({ filePath, line, column }) => {
    try {
      await execShell(`code --goto ${JSON.stringify(`${filePath}:${line}:${column}`)}`);
      return textResult(`Opened ${filePath} at line ${line}, column ${column}`);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("open_diff", {
    title: "Open Diff",
    description: "Open a side-by-side diff view of two files in VSCode.",
    inputSchema: {
      leftPath: z.string().describe("Absolute path to the left file"),
      rightPath: z.string().describe("Absolute path to the right file"),
    },
  }, async ({ leftPath, rightPath }) => {
    try {
      await execShell(`code --diff ${JSON.stringify(leftPath)} ${JSON.stringify(rightPath)}`);
      return textResult(`Opened diff: ${leftPath} ↔ ${rightPath}`);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("read_file", {
    title: "Read File",
    description: "Read the contents of a file from the filesystem.",
    inputSchema: {
      filePath: z.string().describe("Absolute path to the file to read"),
      maxLines: z.number().int().optional().describe("Maximum number of lines to return (default: all)"),
    },
  }, async ({ filePath, maxLines }) => {
    try {
      if (!existsSync(filePath)) {
        return textResult(`File not found: ${filePath}`, true);
      }
      let content = await readFile(filePath, "utf-8");
      if (maxLines !== undefined) {
        const lines = content.split("\n");
        content = lines.slice(0, maxLines).join("\n");
        if (lines.length > maxLines) {
          content += `\n... (${lines.length - maxLines} more lines)`;
        }
      }
      return textResult(content);
    } catch (error) {
      return textResult(`Failed to read file: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("list_open_editors", {
    title: "List Open Editors",
    description:
      "List files currently open in VSCode editor tabs. " +
      "Note: relies on recently modified files heuristic since the code CLI doesn't expose tabs directly.",
    inputSchema: {},
  }, async () => {
    // The code CLI doesn't directly expose open tabs.
    // We can use `code --status` to get some info.
    try {
      const { stdout } = await execShell("code --status", { timeout: 10_000 });
      return textResult(stdout || "No status information available.");
    } catch (error) {
      return textResult(`Failed to get editor status: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });
}
