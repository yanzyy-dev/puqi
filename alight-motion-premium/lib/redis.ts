import { CONFIG } from './config';

const redisUrl: string = CONFIG.redisUrl;
const redisToken: string = CONFIG.redisToken;

export async function redis<T = unknown>(...command: (string | number)[]): Promise<T> {
  if (!redisToken || redisToken === 'PASTE_NEW_ROTATED_UPSTASH_TOKEN_HERE') {
    throw new Error('Set a newly rotated Upstash token in lib/config.ts before deployment');
  }
  const response = await fetch(redisUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store'
  });
  if (!response.ok) throw new Error(`Redis request failed (${response.status})`);
  const body = await response.json();
  if (body.error) throw new Error(body.error);
  return body.result as T;
}

export const licenseKey = (token: string) => `amprem:license:${token}`;
export const LICENSE_INDEX = 'amprem:licenses:index';
