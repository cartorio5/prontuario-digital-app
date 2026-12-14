import { readFileSync } from 'node:fs';

const EXPECTED_REF = 'bxqgbsunyphlfbcmmrki';
const BLOCKED = new Set([
  'tsgawthdfjhbtqclzirv',
  'vmrqjalsrkxgmhxppwqj',
  'ownoahusolgobatrqvga',
]);

function readEnv(file) {
  const map = {};
  const raw = readFileSync(file, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    map[trimmed.slice(0, separator)] = trimmed.slice(separator + 1);
  }
  return map;
}

function keyKind(key) {
  if (key.startsWith('sb_secret_')) return 'server-secret';
  if (key.startsWith('sb_publishable_')) return 'publishable';
  if (key.startsWith('eyJ')) return 'jwt';
  return 'other';
}

const env = readEnv(new URL('../.env', import.meta.url));
const rawUrl = env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
const parsed = new URL(rawUrl);
const ref = parsed.hostname.split('.')[0];
const kind = keyKind(key);

if (BLOCKED.has(ref)) {
  console.log(JSON.stringify({ ok: false, reason: 'blocked-project' }));
  process.exit(2);
}

if (ref !== EXPECTED_REF || parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) {
  console.log(JSON.stringify({ ok: false, reason: 'unexpected-host' }));
  process.exit(3);
}

if (kind !== 'publishable' || parsed.pathname !== '/') {
  console.log(JSON.stringify({ ok: false, reason: 'unexpected-config', kind, path: parsed.pathname }));
  process.exit(4);
}

const origin = `https://${parsed.hostname}`;
const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  Accept: 'application/json',
};

async function readJson(path) {
  const response = await fetch(`${origin}${path}`, { method: 'GET', headers });
  const text = await response.text();
  if (text.includes(key)) {
    return { status: response.status, code: 'redacted', leaked: true };
  }

  let code = '';
  try {
    const body = JSON.parse(text);
    code = body && typeof body.code === 'string' ? body.code : '';
  } catch {
    code = '';
  }
  return { status: response.status, code, leaked: false };
}

const [health, settings, absentTable] = await Promise.all([
  readJson('/auth/v1/health'),
  readJson('/auth/v1/settings'),
  readJson('/rest/v1/clinicas?select=id'),
]);

const ok = health.status === 200
  && settings.status === 200
  && absentTable.status === 404
  && absentTable.code === 'PGRST205'
  && !health.leaked
  && !settings.leaked
  && !absentTable.leaked;

console.log(JSON.stringify({
  ok,
  projectRef: ref,
  keyKind: kind,
  keyLength: key.length,
  healthStatus: health.status,
  settingsStatus: settings.status,
  absentTableStatus: absentTable.status,
  absentTableCode: absentTable.code,
}));

process.exit(ok ? 0 : 1);
