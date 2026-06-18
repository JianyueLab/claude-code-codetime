import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Input, State, TranscriptLog } from './types';
import { logger } from './logger';

const THROTTLE_SECONDS = 60;

function homeDir(): string {
  return process.env.CODETIME_HOME?.trim() || os.homedir() || process.cwd();
}

function nowSeconds(): number {
  return Date.now() / 1000;
}

/** Read and parse the hook payload from stdin (fd 0). */
export function parseInput(): Input | undefined {
  try {
    const stdinData = fs.readFileSync(0, 'utf-8');
    if (stdinData.trim()) {
      return JSON.parse(stdinData) as Input;
    }
  } catch (err) {
    logger.errorException(err);
  }
  return undefined;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]/g, '_');
}

/** Path of the throttle state file for this session. */
function getStateFile(inp: Input): string {
  const transcriptPath = inp.transcript_path?.trim();
  if (transcriptPath && fs.existsSync(path.dirname(transcriptPath))) {
    return `${transcriptPath}.codetime`;
  }
  const id = inp.session_id || inp.cwd || 'default';
  return path.join(homeDir(), '.codetime', 'claude-code', `${sanitizeFileName(id)}.codetime`);
}

/** True when enough time has elapsed since the last heartbeat (or none exists). */
export function shouldSendHeartbeat(inp?: Input): boolean {
  if (!inp) return false;
  try {
    const state = JSON.parse(fs.readFileSync(getStateFile(inp), 'utf-8')) as State;
    const last = state.lastHeartbeatAt ?? nowSeconds();
    return nowSeconds() - last >= THROTTLE_SECONDS;
  } catch {
    return true;
  }
}

/** Record that a heartbeat was just sent. */
export async function updateState(inp?: Input): Promise<void> {
  if (!inp) return;
  const file = getStateFile(inp);
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  await fs.promises.writeFile(file, JSON.stringify({ lastHeartbeatAt: nowSeconds() } as State));
}

/** Project name shown on the dashboard: basename of the working directory. */
export function projectName(cwd: string | undefined): string {
  if (!cwd) return 'unknown';
  return path.basename(cwd) || 'unknown';
}

/** Human-friendly OS name for the `platform` field. */
export function platformName(): string {
  switch (os.platform()) {
    case 'darwin':
      return 'macOS';
    case 'win32':
      return 'Windows';
    case 'linux':
      return 'Linux';
    default:
      return os.platform();
  }
}

/**
 * Fallback when a hook carries no tool input: scan the tail of the transcript
 * for the most recent edited/read file path.
 */
export function lastFileFromTranscript(transcriptPath: string | undefined): string | undefined {
  if (!transcriptPath) return undefined;
  let content: string;
  try {
    content = fs.readFileSync(transcriptPath, 'utf-8');
  } catch {
    return undefined;
  }
  const lines = content.split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      const log = JSON.parse(line) as TranscriptLog;
      const fp = log.toolUseResult?.filePath;
      if (fp) return fp;
    } catch {
      // Skip malformed lines.
    }
  }
  return undefined;
}
