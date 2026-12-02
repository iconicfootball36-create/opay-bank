import type { IncomingMessage, ServerResponse } from 'node:http';
import { getMonnifyBanksPayload, requireGet, sendJson } from '../_lib/monnify.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!requireGet(req, res)) return;
  const result = await getMonnifyBanksPayload();
  return sendJson(res, result.status, result.body);
}
