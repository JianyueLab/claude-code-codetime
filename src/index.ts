#!/usr/bin/env node
import { hasToken, logMissingTokenHint } from './config';
import { buildEvent } from './event';
import { sendEvent } from './api';
import { logger, LogLevel } from './logger';
import { parseInput, shouldSendHeartbeat, updateState } from './utils';

async function main(): Promise<void> {
  logger.setLevel(process.env.CODETIME_DEBUG === 'true' ? LogLevel.DEBUG : LogLevel.INFO);

  const inp = parseInput();

  try {
    if (inp) logger.debug(`Hook: ${inp.hook_event_name} tool=${inp.tool_name ?? '-'}`);

    if (!hasToken()) {
      logMissingTokenHint();
      return;
    }

    if (!inp || !shouldSendHeartbeat(inp)) return;

    const event = await buildEvent(inp);
    if (event && (await sendEvent(event))) {
      await updateState(inp);
    }
  } catch (err) {
    logger.errorException(err);
  }
}

// A hook must never block Claude Code: swallow everything and exit 0.
main()
  .catch((err) => logger.errorException(err))
  .finally(() => process.exit(0));
