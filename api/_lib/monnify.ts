import type { IncomingMessage, ServerResponse } from 'node:http';

const ALLOWED_MONNIFY_HOSTS = new Set([
  'https://api.monnify.com',
  'https://sandbox.monnify.com',
]);

export interface MonnifyBank {
  name: string;
  code: string;
  ussdTemplate?: string | null;
  baseUssdCode?: string | null;
  transferUssdTemplate?: string | null;
}

interface TokenCache {
  accessToken: string;
  expiresAt: number;
  baseUrl: string;
}

let cachedToken: TokenCache | null = null;
let cachedBanks: { items: MonnifyBank[]; fetchedAt: number; baseUrl: string } | null = null;

function cleanEnv(value: string | undefined): string {
  return (value || '').trim().replace(/^['"]|['"]$/g, '');
}

function getAlternateBaseUrl(baseUrl: string): string {
  return baseUrl.includes('sandbox')
    ? 'https://api.monnify.com'
    : 'https://sandbox.monnify.com';
}

export function getMonnifyConfig() {
  const apiKey = cleanEnv(process.env.MONNIFY_API_KEY);
  const secretKey = cleanEnv(process.env.MONNIFY_SECRET_KEY);
  const rawBase = cleanEnv(process.env.MONNIFY_BASE_URL).replace(/\/+$/, '');

  let baseUrl: string;
  if (apiKey.startsWith('MK_TEST_')) {
    baseUrl = 'https://sandbox.monnify.com';
  } else if (apiKey.startsWith('MK_PROD_')) {
    baseUrl = 'https://api.monnify.com';
  } else if (rawBase && ALLOWED_MONNIFY_HOSTS.has(rawBase)) {
    baseUrl = rawBase;
  } else {
    baseUrl = 'https://api.monnify.com';
  }

  return {
    configured: Boolean(apiKey && secretKey),
    apiKey,
    secretKey,
    baseUrl,
  };
}

async function requestMonnifyToken(
  baseUrl: string,
  credentials: string,
): Promise<{
  ok: boolean;
  status: number;
  accessToken?: string;
  expiresIn?: number;
  responseMessage?: string;
}> {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
  });

  const payload = (await res.json()) as {
    requestSuccessful?: boolean;
    responseMessage?: string;
    responseBody?: { accessToken?: string; expiresIn?: number };
  };

  if (res.ok && payload.requestSuccessful && payload.responseBody?.accessToken) {
    return {
      ok: true,
      status: res.status,
      accessToken: payload.responseBody.accessToken,
      expiresIn: payload.responseBody.expiresIn || 3600,
    };
  }

  return {
    ok: false,
    status: res.status,
    responseMessage: payload.responseMessage || 'Monnify authentication failed',
  };
}

export async function getMonnifyAccessToken(): Promise<{ accessToken: string; baseUrl: string }> {
  const { configured, apiKey, secretKey, baseUrl } = getMonnifyConfig();
  if (!configured) {
    throw new Error('MONNIFY_NOT_CONFIGURED');
  }

  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return { accessToken: cachedToken.accessToken, baseUrl: cachedToken.baseUrl };
  }

  const credentials = Buffer.from(`${apiKey}:${secretKey}`).toString('base64');
  let activeBaseUrl = baseUrl;
  let auth = await requestMonnifyToken(activeBaseUrl, credentials);

  if (
    !auth.ok &&
    (auth.status === 401 || /environment|credentials/i.test(auth.responseMessage || ''))
  ) {
    const fallbackUrl = getAlternateBaseUrl(activeBaseUrl);
    const fallbackAuth = await requestMonnifyToken(fallbackUrl, credentials);
    if (fallbackAuth.ok && fallbackAuth.accessToken) {
      activeBaseUrl = fallbackUrl;
      auth = fallbackAuth;
    }
  }

  if (!auth.ok || !auth.accessToken) {
    cachedToken = null;
    throw new Error(auth.responseMessage || 'Monnify authentication failed');
  }

  if (cachedBanks && cachedBanks.baseUrl !== activeBaseUrl) {
    cachedBanks = null;
  }

  cachedToken = {
    accessToken: auth.accessToken,
    expiresAt: Date.now() + (auth.expiresIn || 3600) * 1000,
    baseUrl: activeBaseUrl,
  };

  return { accessToken: cachedToken.accessToken, baseUrl: cachedToken.baseUrl };
}

export async function fetchMonnifyBanks(force = false): Promise<MonnifyBank[]> {
  let { accessToken, baseUrl } = await getMonnifyAccessToken();

  if (
    !force &&
    cachedBanks &&
    cachedBanks.baseUrl === baseUrl &&
    Date.now() - cachedBanks.fetchedAt < 3600_000
  ) {
    return cachedBanks.items;
  }

  let res = await fetch(`${baseUrl}/api/v1/banks`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401) {
    cachedToken = null;
    ({ accessToken, baseUrl } = await getMonnifyAccessToken());
    res = await fetch(`${baseUrl}/api/v1/banks`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  const payload = (await res.json()) as {
    requestSuccessful?: boolean;
    responseBody?: MonnifyBank[];
  };

  if (res.ok && payload.requestSuccessful && Array.isArray(payload.responseBody)) {
    cachedBanks = { items: payload.responseBody, fetchedAt: Date.now(), baseUrl };
    return payload.responseBody;
  }

  return [];
}

function normalizeBankName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/plc|limited|ltd|nigeria|bank|mfb|microfinance/g, '');
}

async function resolveBankCodeForMonnify(bankCode: string, bankName?: string): Promise<string> {
  if (!bankName) return bankCode;
  try {
    const banks = await fetchMonnifyBanks();
    if (!banks.length) return bankCode;

    const exact = banks.find((b) => b.code === bankCode);
    if (exact) return exact.code;

    const target = normalizeBankName(bankName);
    const byName = banks.find((b) => {
      const candidate = normalizeBankName(b.name);
      return candidate === target || candidate.includes(target) || target.includes(candidate);
    });
    return byName?.code || bankCode;
  } catch {
    return bankCode;
  }
}

export async function resolveMonnifyAccount(params: {
  accountNumber: string;
  rawBankCode: string;
  bankName?: string;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const accountNumber = params.accountNumber.trim();
  const rawBankCode = params.rawBankCode.trim();
  const bankName = params.bankName?.trim() || undefined;

  if (!/^\d{10}$/.test(accountNumber)) {
    return {
      status: 400,
      body: { ok: false, error: 'Account number must be exactly 10 digits.' },
    };
  }
  if (!/^\d{3,6}$/.test(rawBankCode)) {
    return {
      status: 400,
      body: { ok: false, error: 'Invalid bank code.' },
    };
  }

  const { configured } = getMonnifyConfig();
  if (!configured) {
    return {
      status: 200,
      body: {
        ok: false,
        configured: false,
        error: 'Monnify API keys are not configured on the server.',
      },
    };
  }

  try {
    let { accessToken: token, baseUrl } = await getMonnifyAccessToken();
    const resolvedBankCode = await resolveBankCodeForMonnify(rawBankCode, bankName);

    const candidateCodes = [resolvedBankCode];
    if (bankName && /opay/i.test(bankName)) {
      for (const alt of ['999992', '305', '100004']) {
        if (!candidateCodes.includes(alt)) candidateCodes.push(alt);
      }
    } else if (bankName && /palmpay/i.test(bankName) && !candidateCodes.includes('100033')) {
      candidateCodes.unshift('100033');
    } else if (bankName && /moniepoint/i.test(bankName)) {
      for (const alt of ['50515', '090405']) {
        if (!candidateCodes.includes(alt)) candidateCodes.push(alt);
      }
    }

    let lastResponse: Response | null = null;
    let lastData: {
      requestSuccessful?: boolean;
      responseMessage?: string;
      responseBody?: {
        accountNumber?: string;
        accountName?: string;
        bankCode?: string;
        bankName?: string;
      } | null;
    } | null = null;

    for (const codeToTry of candidateCodes) {
      const buildUrl = (host: string) => {
        const url = new URL(`${host}/api/v2/disbursements/account/validate`);
        url.searchParams.set('accountNumber', accountNumber);
        url.searchParams.set('bankCode', codeToTry);
        return url.toString();
      };

      let response = await fetch(buildUrl(baseUrl), {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        cachedToken = null;
        ({ accessToken: token, baseUrl } = await getMonnifyAccessToken());
        response = await fetch(buildUrl(baseUrl), {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      const data = (await response.json()) as {
        requestSuccessful?: boolean;
        responseMessage?: string;
        responseBody?: {
          accountNumber?: string;
          accountName?: string;
          bankCode?: string;
          bankName?: string;
        } | null;
      };

      if (response.ok && data.requestSuccessful && data.responseBody?.accountName) {
        return {
          status: 200,
          body: {
            ok: true,
            configured: true,
            accountNumber: data.responseBody.accountNumber || accountNumber,
            accountName: data.responseBody.accountName,
            bankCode: data.responseBody.bankCode || codeToTry,
            bankName: data.responseBody.bankName || bankName,
          },
        };
      }

      lastResponse = response;
      lastData = data;
    }

    return {
      status: lastResponse?.ok ? 404 : lastResponse?.status || 404,
      body: {
        ok: false,
        configured: true,
        error:
          lastData?.responseMessage ||
          'Could not verify this account number with the selected bank.',
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Monnify account enquiry failed';
    return {
      status: 502,
      body: {
        ok: false,
        configured: true,
        error: message,
      },
    };
  }
}

export function getMonnifyStatusPayload() {
  const { configured, baseUrl } = getMonnifyConfig();
  return {
    configured,
    environment: !configured ? 'unconfigured' : baseUrl.includes('sandbox') ? 'sandbox' : 'live',
  };
}

export async function getMonnifyBanksPayload(): Promise<{
  status: number;
  body: Record<string, unknown>;
}> {
  const { configured } = getMonnifyConfig();
  if (!configured) {
    return {
      status: 200,
      body: { ok: false, configured: false, banks: [] },
    };
  }
  try {
    const banks = await fetchMonnifyBanks();
    return {
      status: 200,
      body: { ok: true, configured: true, banks },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load Monnify banks';
    return {
      status: 502,
      body: { ok: false, configured: true, error: message, banks: [] },
    };
  }
}

export function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export function requireGet(req: IncomingMessage, res: ServerResponse): boolean {
  if (req.method && req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return false;
  }
  return true;
}
