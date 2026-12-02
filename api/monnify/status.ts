import type { IncomingMessage, ServerResponse } from 'node:http';
import { getMonnifyStatusPayload, requireGet, sendJson } from '../_lib/monnify.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!requireGet(req, res)) return;
  return sendJson(res, 200, getMonnifyStatusPayload());
}
