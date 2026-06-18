import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { logger } from './logger';

const DEFAULT_API_URL = 'https://api.codetime.dev';

function homeDir(): string {
  return process.env.CODETIME_HOME?.trim() || os.homedir() || process.cwd();
}

function configFile(): string {
  return path.join(homeDir(), '.codetime', 'config.json');
}

/**
 * Resolve the CodeTime upload token: CODETIME_TOKEN env first, then
 * ~/.codetime/config.json { "token": "..." }. Returns null when unset.
 */
export function getToken(): string | null {
  const fromEnv = process.env.CODETIME_TOKEN?.trim();
  if (fromEnv) return fromEnv;

  try {
    const raw = fs.readFileSync(configFile(), 'utf-8');
    const token = (JSON.parse(raw) as { token?: string }).token?.trim();
    if (token) return token;
  } catch {
    // Missing/unreadable config is expected before setup.
  }
  return null;
}

/** Base URL of the CodeTime API, overridable via CODETIME_API_URL. */
export function getApiUrl(): string {
  return process.env.CODETIME_API_URL?.trim() || DEFAULT_API_URL;
}

export function hasToken(): boolean {
  return getToken() !== null;
}

export function logMissingTokenHint() {
  logger.info(
    `No CodeTime token found. Set CODETIME_TOKEN or write ${configFile()} as {"token":"<your token from codetime.dev>"}.`,
  );
}
