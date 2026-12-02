import type { IncomingMessage, ServerResponse } from 'node:http';
import { requireGet, resolveMonnifyAccount, sendJson } from '../_lib/monnify.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!requireGet(req, res)) return;

  const url = new URL(req.url || '/', 'http://localhost');
  const accountNumber = url.searchParams.get('accountNumber') || '';
  const rawBankCode = url.searchParams.get('bankCode') || '';
  const bankName = url.searchParams.get('bankName') || undefined;

  const result = await resolveMonnifyAccount({
    accountNumber,
    rawBankCode,
    bankName,
  });

  return sendJson(res, result.status, result.body);
}
