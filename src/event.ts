import * as os from 'os';
import * as path from 'path';
import { CodeTimeEvent, Input, OperationType } from './types';
import { detectLanguage } from './language';
import { getGitInfo } from './git';
import { lastFileFromTranscript, platformName, projectName } from './utils';

const EDITOR = 'Claude Code';

const WRITE_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const READ_TOOLS = new Set(['Read', 'NotebookRead']);

/** Extract the active file path from a hook's tool input, if any. */
function fileFromInput(inp: Input): string | undefined {
  const ti = inp.tool_input;
  if (!ti) return undefined;
  return (ti.file_path || ti.notebook_path)?.trim() || undefined;
}

/** Decide whether this event represents a write or a read. */
function operationFor(inp: Input): OperationType {
  if (inp.tool_name && WRITE_TOOLS.has(inp.tool_name)) return 'write';
  return 'read';
}

/**
 * Build the CodeTime event payload for a hook invocation. Returns null only on
 * unexpected failure — callers should treat null as "skip this heartbeat".
 *
 * - File-editing tools (Edit/Write/Read/...) produce a per-file event with a
 *   language derived from the extension.
 * - Other events (prompt submit, session/compact) produce a project-level
 *   event keyed on the working directory.
 */
export async function buildEvent(inp: Input): Promise<CodeTimeEvent | null> {
  const cwd = inp.cwd;
  const project = projectName(cwd);

  let absoluteFile = fileFromInput(inp);
  const isFileTool =
    !!inp.tool_name && (WRITE_TOOLS.has(inp.tool_name) || READ_TOOLS.has(inp.tool_name));

  // For file tools missing an explicit path, try the transcript tail.
  if (!absoluteFile && isFileTool) {
    absoluteFile = lastFileFromTranscript(inp.transcript_path);
  }

  const git = await getGitInfo(cwd);
  const operationType = operationFor(inp);

  let language: string;
  let relativeFile: string;

  if (absoluteFile) {
    language = detectLanguage(absoluteFile);
    relativeFile = cwd ? path.relative(cwd, absoluteFile) || path.basename(absoluteFile) : absoluteFile;
  } else {
    // Project-level heartbeat — no specific file.
    language = 'Other';
    relativeFile = project;
    absoluteFile = cwd ?? project;
  }

  return {
    project,
    language,
    relativeFile,
    absoluteFile,
    editor: EDITOR,
    platform: platformName(),
    platformArch: os.arch(),
    eventTime: Date.now(),
    eventType: inp.hook_event_name,
    gitOrigin: git.gitOrigin,
    gitBranch: git.gitBranch,
    operationType,
  };
}
