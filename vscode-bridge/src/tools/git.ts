import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execShell, textResult } from "../utils/vscode-cli.js";

export function registerGitTools(server: McpServer) {
  server.registerTool("git_status", {
    title: "Git Status",
    description: "Show the working tree status (staged, unstaged, untracked files).",
    inputSchema: {
      cwd: z.string().describe("Absolute path to the git repository"),
    },
  }, async ({ cwd }) => {
    try {
      const { stdout } = await execShell("git status", { cwd });
      return textResult(stdout);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("git_diff", {
    title: "Git Diff",
    description: "Show changes between commits, working tree, etc.",
    inputSchema: {
      cwd: z.string().describe("Absolute path to the git repository"),
      staged: z.boolean().default(false).describe("Show only staged changes (--cached)"),
      path: z.string().optional().describe("Limit diff to a specific file or directory"),
    },
  }, async ({ cwd, staged, path }) => {
    try {
      let cmd = "git diff";
      if (staged) cmd += " --cached";
      if (path) cmd += ` -- ${JSON.stringify(path)}`;
      const { stdout } = await execShell(cmd, { cwd });
      return textResult(stdout || "No changes.");
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("git_log", {
    title: "Git Log",
    description: "Show recent commit history.",
    inputSchema: {
      cwd: z.string().describe("Absolute path to the git repository"),
      maxCount: z
        .number()
        .int()
        .min(1)
        .max(100)
        .default(10)
        .describe("Number of commits to show"),
      oneline: z.boolean().default(true).describe("Compact one-line format"),
    },
  }, async ({ cwd, maxCount, oneline }) => {
    try {
      const format = oneline ? "--oneline" : "--format=medium";
      const { stdout } = await execShell(
        `git log ${format} -n ${maxCount}`,
        { cwd }
      );
      return textResult(stdout || "No commits.");
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("git_branch", {
    title: "Git Branch",
    description: "List branches or show the current branch.",
    inputSchema: {
      cwd: z.string().describe("Absolute path to the git repository"),
      all: z.boolean().default(false).describe("Show remote branches too (-a)"),
    },
  }, async ({ cwd, all }) => {
    try {
      const flag = all ? "-a" : "";
      const { stdout } = await execShell(`git branch ${flag}`, { cwd });
      return textResult(stdout || "No branches.");
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("git_show", {
    title: "Git Show",
    description: "Show the contents of a specific commit.",
    inputSchema: {
      cwd: z.string().describe("Absolute path to the git repository"),
      ref: z.string().default("HEAD").describe("Commit ref (SHA, branch, tag, HEAD)"),
      stat: z.boolean().default(false).describe("Show only file stats, not full diff"),
    },
  }, async ({ cwd, ref, stat }) => {
    try {
      const flag = stat ? "--stat" : "";
      const { stdout } = await execShell(`git show ${flag} ${ref}`, { cwd, timeout: 30_000 });
      return textResult(stdout);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("git_blame", {
    title: "Git Blame",
    description: "Show who last modified each line of a file.",
    inputSchema: {
      cwd: z.string().describe("Absolute path to the git repository"),
      filePath: z.string().describe("Path to the file (relative to repo root)"),
      startLine: z.number().int().optional().describe("Start line number"),
      endLine: z.number().int().optional().describe("End line number"),
    },
  }, async ({ cwd, filePath, startLine, endLine }) => {
    try {
      let cmd = `git blame ${JSON.stringify(filePath)}`;
      if (startLine !== undefined && endLine !== undefined) {
        cmd = `git blame -L ${startLine},${endLine} ${JSON.stringify(filePath)}`;
      }
      const { stdout } = await execShell(cmd, { cwd, timeout: 15_000 });
      return textResult(stdout);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });
}
