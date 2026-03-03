import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const DEFAULT_TIMEOUT = 15_000;

export interface ExecResult {
  stdout: string;
  stderr: string;
}

/**
 * Execute a VSCode CLI command (e.g. `code --command workbench.action.closeAllEditors`).
 */
export async function executeVSCodeCommand(commandId: string): Promise<ExecResult> {
  return execShell(`code --command ${shellEscape(commandId)}`);
}

/**
 * Execute a shell command and return stdout/stderr.
 */
export async function execShell(
  command: string,
  options: { cwd?: string; timeout?: number } = {}
): Promise<ExecResult> {
  const { cwd, timeout = DEFAULT_TIMEOUT } = options;
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd,
      timeout,
      maxBuffer: 10 * 1024 * 1024, // 10MB
    });
    return { stdout: stdout.trim(), stderr: stderr.trim() };
  } catch (error: unknown) {
    const err = error as { stdout?: string; stderr?: string; message?: string };
    throw new Error(
      err.stderr || err.message || "Command failed"
    );
  }
}

/**
 * Escape a string for safe shell usage.
 */
function shellEscape(str: string): string {
  return `'${str.replace(/'/g, "'\\''")}'`;
}

/**
 * Build a tool result content block.
 */
export function textResult(text: string, isError = false) {
  return {
    content: [{ type: "text" as const, text }],
    isError,
  };
}

/**
 * Build a JSON tool result.
 */
export function jsonResult(data: unknown, isError = false) {
  return textResult(JSON.stringify(data, null, 2), isError);
}
