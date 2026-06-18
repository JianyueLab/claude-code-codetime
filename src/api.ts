import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';
import { CodeTimeEvent } from './types';
import { getApiUrl, getToken } from './config';
import { VERSION } from './version';
import { logger } from './logger';

const EVENT_LOG_PATH = '/v3/users/event-log';

function proxyConfigured(): boolean {
  return !!(
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy
  );
}

/** POST a single event to CodeTime. Resolves true on 2xx, false otherwise. */
export function sendEvent(event: CodeTimeEvent): Promise<boolean> {
  return new Promise((resolve) => {
    const token = getToken();
    if (!token) {
      resolve(false);
      return;
    }

    if (proxyConfigured()) {
      // Proxy tunneling (CONNECT) is not yet implemented; attempt direct.
      logger.info('A proxy is configured but not supported yet; attempting a direct connection.');
    }

    let url: URL;
    try {
      url = new URL(EVENT_LOG_PATH, getApiUrl());
    } catch (err) {
      logger.errorException(err);
      resolve(false);
      return;
    }

    const body = JSON.stringify(event);
    const isHttps = url.protocol === 'https:';
    const lib = isHttps ? https : http;

    const req = lib.request(
      {
        hostname: url.hostname,
        port: url.port || (isHttps ? 443 : 80),
        path: url.pathname + url.search,
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          'User-Agent': `claude-code-codetime/${VERSION}`,
        },
        timeout: 10000,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const chunks: Buffer[] = [];
        res.on('data', (c) => chunks.push(c as Buffer));
        res.on('end', () => {
          if (status >= 200 && status < 300) {
            logger.debug(`Event sent (${status}) ${event.eventType} ${event.relativeFile}`);
            resolve(true);
          } else if (status === 401) {
            logger.error('CodeTime returned 401 Unauthorized — check your CODETIME_TOKEN.');
            resolve(false);
          } else {
            logger.error(`CodeTime returned HTTP ${status}: ${Buffer.concat(chunks).toString().slice(0, 500)}`);
            resolve(false);
          }
        });
      },
    );

    req.on('timeout', () => {
      req.destroy(new Error('request timed out'));
    });
    req.on('error', (err) => {
      logger.errorException(err);
      resolve(false);
    });

    req.write(body);
    req.end();
  });
}
