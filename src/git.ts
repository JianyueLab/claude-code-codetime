import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

async function git(cwd: string, args: string[]): Promise<string | null> {
  try {
    const { stdout } = await execFileAsync('git', args, {
      cwd,
      windowsHide: true,
      timeout: 3000,
    });
    const out = stdout.toString().trim();
    return out || null;
  } catch {
    return null;
  }
}

export type GitInfo = { gitBranch: string | null; gitOrigin: string | null };

/** Detect the current branch and remote origin URL for `cwd`. */
export async function getGitInfo(cwd: string | undefined): Promise<GitInfo> {
  if (!cwd) return { gitBranch: null, gitOrigin: null };

  const [branch, origin] = await Promise.all([
    git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']),
    git(cwd, ['config', '--get', 'remote.origin.url']),
  ]);

  return {
    gitBranch: branch === 'HEAD' ? null : branch,
    gitOrigin: origin,
  };
}
