import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execShell, textResult, jsonResult } from "../utils/vscode-cli.js";
import { readdir, stat } from "fs/promises";
import { join } from "path";

export function registerWorkspaceTools(server: McpServer) {
  server.registerTool("list_extensions", {
    title: "List VSCode Extensions",
    description: "List all installed VSCode extensions.",
    inputSchema: {},
  }, async () => {
    try {
      const { stdout } = await execShell("code --list-extensions --show-versions", { timeout: 10_000 });
      const extensions = stdout.split("\n").filter(Boolean);
      return jsonResult({
        count: extensions.length,
        extensions,
      });
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("install_extension", {
    title: "Install VSCode Extension",
    description: "Install a VSCode extension by its ID.",
    inputSchema: {
      extensionId: z
        .string()
        .describe("Extension ID (e.g. 'esbenp.prettier-vscode')"),
    },
  }, async ({ extensionId }) => {
    try {
      const { stdout } = await execShell(
        `code --install-extension ${JSON.stringify(extensionId)}`,
        { timeout: 60_000 }
      );
      return textResult(stdout || `Extension ${extensionId} installed.`);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("uninstall_extension", {
    title: "Uninstall VSCode Extension",
    description: "Uninstall a VSCode extension by its ID.",
    inputSchema: {
      extensionId: z
        .string()
        .describe("Extension ID to uninstall"),
    },
  }, async ({ extensionId }) => {
    try {
      const { stdout } = await execShell(
        `code --uninstall-extension ${JSON.stringify(extensionId)}`,
        { timeout: 30_000 }
      );
      return textResult(stdout || `Extension ${extensionId} uninstalled.`);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("list_workspace_files", {
    title: "List Workspace Files",
    description:
      "List files and directories in a workspace directory. " +
      "Returns a tree structure up to the specified depth.",
    inputSchema: {
      directory: z.string().describe("Absolute path to the directory"),
      maxDepth: z.number().int().min(1).max(5).default(2).describe("Max directory depth (default: 2)"),
      showHidden: z.boolean().default(false).describe("Include hidden files/directories"),
    },
  }, async ({ directory, maxDepth, showHidden }) => {
    try {
      const tree = await buildTree(directory, maxDepth, showHidden);
      return textResult(tree);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });

  server.registerTool("get_workspace_info", {
    title: "Get Workspace Info",
    description:
      "Get information about the current workspace: folder contents, " +
      "settings files, and environment details.",
    inputSchema: {
      directory: z.string().describe("Absolute path to the workspace root"),
    },
  }, async ({ directory }) => {
    try {
      const entries = await readdir(directory, { withFileTypes: true });
      const dirs = entries.filter((e) => e.isDirectory()).map((e) => e.name);
      const files = entries.filter((e) => e.isFile()).map((e) => e.name);

      // Check for common config files
      const configFiles = files.filter((f) =>
        [
          "package.json", "tsconfig.json", ".eslintrc", ".prettierrc",
          "Cargo.toml", "go.mod", "pyproject.toml", "Makefile",
          ".gitignore", ".editorconfig",
        ].some((cfg) => f.startsWith(cfg.split(".")[0]!))
      );

      const info: Record<string, unknown> = {
        path: directory,
        directories: dirs,
        files: files.slice(0, 50),
        configFiles,
        totalEntries: entries.length,
      };

      // Try to get git info
      try {
        const { stdout: branch } = await execShell("git rev-parse --abbrev-ref HEAD", { cwd: directory, timeout: 3000 });
        const { stdout: remote } = await execShell("git remote get-url origin", { cwd: directory, timeout: 3000 });
        info.git = { branch, remote };
      } catch {
        // Not a git repo, ignore
      }

      return jsonResult(info);
    } catch (error) {
      return textResult(`Failed: ${error instanceof Error ? error.message : String(error)}`, true);
    }
  });
}

async function buildTree(dir: string, maxDepth: number, showHidden: boolean, prefix = "", depth = 0): Promise<string> {
  if (depth >= maxDepth) return "";

  let result = "";
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    const filtered = showHidden
      ? entries
      : entries.filter((e) => !e.name.startsWith("."));

    // Sort: directories first, then files
    filtered.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

    for (let i = 0; i < filtered.length; i++) {
      const entry = filtered[i]!;
      const isLast = i === filtered.length - 1;
      const connector = isLast ? "└── " : "├── ";
      const childPrefix = isLast ? "    " : "│   ";

      if (entry.isDirectory()) {
        result += `${prefix}${connector}${entry.name}/\n`;
        const subtree = await buildTree(
          join(dir, entry.name),
          maxDepth,
          showHidden,
          prefix + childPrefix,
          depth + 1
        );
        result += subtree;
      } else {
        const stats = await stat(join(dir, entry.name)).catch(() => null);
        const size = stats ? formatSize(stats.size) : "";
        result += `${prefix}${connector}${entry.name}${size ? ` (${size})` : ""}\n`;
      }
    }
  } catch {
    result += `${prefix}(permission denied)\n`;
  }

  return result;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}
