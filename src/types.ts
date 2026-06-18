export type HookEvent =
  | 'PreToolUse'
  | 'PostToolUse'
  | 'Notification'
  | 'UserPromptSubmit'
  | 'SubagentStop'
  | 'PreCompact'
  | 'SessionStart'
  | 'SessionEnd';

/** Parsed JSON the Claude Code harness writes to the hook's stdin. */
export type Input = {
  session_id?: string;
  transcript_path?: string;
  agent_transcript_path?: string;
  cwd?: string;
  hook_event_name: HookEvent;
  tool_name?: string;
  tool_input?: {
    file_path?: string;
    notebook_path?: string;
    [key: string]: unknown;
  };
};

/** Throttle state persisted next to the transcript. */
export type State = {
  lastHeartbeatAt?: number;
};

/** A single line of a Claude Code transcript .jsonl file (subset we read). */
export type TranscriptLog = {
  cwd?: string;
  gitBranch?: string;
  version?: string;
  type?: string;
  toolUseResult?: {
    filePath?: string;
  };
};

export type OperationType = 'read' | 'write';

/** The payload CodeTime's POST /v3/users/event-log expects. */
export type CodeTimeEvent = {
  project: string;
  language: string;
  relativeFile: string;
  absoluteFile: string;
  editor: string;
  platform: string;
  platformArch: string;
  eventTime: number;
  eventType: string;
  gitOrigin: string | null;
  gitBranch: string | null;
  operationType: OperationType;
};
