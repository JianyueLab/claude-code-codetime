import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  ERROR = 2,
}

function homeDir(): string {
  return process.env.CODETIME_HOME?.trim() || os.homedir() || process.cwd();
}

/** Path of the rolling log file: ~/.codetime/codetime.log */
export function logFile(): string {
  return path.join(homeDir(), '.codetime', 'codetime.log');
}

class Logger {
  private level: LogLevel = LogLevel.INFO;

  setLevel(level: LogLevel) {
    this.level = level;
  }

  private write(level: string, msg: string) {
    const line = `${new Date().toISOString()} [${level}] ${msg}\n`;
    try {
      const file = logFile();
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.appendFileSync(file, line);
    } catch {
      // Logging must never throw — fall back to stderr.
      process.stderr.write(line);
    }
  }

  debug(msg: string) {
    if (this.level <= LogLevel.DEBUG) this.write('DEBUG', msg);
  }

  info(msg: string) {
    if (this.level <= LogLevel.INFO) this.write('INFO', msg);
  }

  error(msg: string) {
    if (this.level <= LogLevel.ERROR) this.write('ERROR', msg);
  }

  errorException(err: unknown) {
    this.error(err instanceof Error ? `${err.message}\n${err.stack ?? ''}` : String(err));
  }
}

export const logger = new Logger();
