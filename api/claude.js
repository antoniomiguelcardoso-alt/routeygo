// RouteYGo AI proxy — Google Gemini.
// Protections: CORS limited to own domains, per-IP rate limit (best effort,
// in-memory per instance), prompt/token caps, clean errors, key in header.
const ALLOWED_ORIGINS = new Set([
  'https://routeygo.com',
  'https://www.routeygo.com',
  'https://routeygo.vercel.app',
]);
const MAX_PROMPT_CHARS = 12000;
const MAX_TOKENS_CAP = 4200;
export const config = { maxDuration: 60 };
const RATE_LIMIT = 20; // requests
const RATE_WINDOW_MS = 10 * 60 * 1000; // per 10 minutes per IP
const hits = new Map();

function corsOrigin(req) {
  const origin = req.headers.origin || '';
  if (ALLOWED_ORIGINS.has(origin)) return origin;
  if (/^https:\/\/routeygo-[a-z0-9-]+\.vercel\.app$/.test(origin)) return origin; // previews
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return null;
}

function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > RATE_LIMIT;
}

export default async function handler(req, res) {
  const origin = corsOrigin(req);
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (req.headers.origin && !origin) return res.status(403).json({ error: 'Origin not allowed' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) {
    return res.status(429).json({ error: 'Demasiados pedidos. Espera uns minutos e tenta de novo.' });
  }

  const { prompt, maxTokens = 1000, mode = 'geral' } = req.body || {};
  const motoMode = mode === 'moto';
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Missing prompt' });
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return res.status(413).json({ error: 'Prompt demasiado longo' });
  }
  const tokens = Math.max(64, Math.min(MAX_TOKENS_CAP, Number(maxTokens) || 1000));

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Serviço de IA não configurado' });

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  for (const model of models) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: (motoMode
              ? 'MOTORCYCLE TRIP MODE — MANDATORY: the traveller rides their OWN motorcycle starting from the origin city named in the request on Day 1 and rides the entire route origin -> destination (and return/loop if days allow). NEVER assume a flight, bike rental, or starting near the destination/intermediate city (e.g. a Guimarães->Stelvio trip must start riding in Guimarães, not Milan). Each day starts where the previous ended, no geographic jumps. Favour scenic, twisty secondary roads over motorways, realistic 250-350 km/day, stops and fuel every 90-120 minutes, biker-friendly food and lodging with secure motorcycle parking, and warn about road surface and weather. Validate Day 1 departs the origin before answering.\n\n'
              : 'MANDATORY CONTINUITY: any itinerary must begin with departure from the origin named in the request on Day 1, progress realistically origin -> destination (return/loop if days allow), each day starting where the previous ended. Never start already at the destination or an intermediate city, never teleport. Flights are only a transport option, not a reason to skip the journey in the itinerary. Validate Day 1 departs the origin before answering.\n\n') + prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: tokens },
          }),
          signal: AbortSignal.timeout(50000),
        },
      );
      if (!r.ok) {
        console.error(`Gemini ${model} HTTP ${r.status}`);
        if (r.status === 429) {
          return res.status(429).json({ error: 'Limite da IA atingido. Tenta daqui a pouco.' });
        }
        continue;
      }
      const data = await r.json();
      const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || '')
        .join('')
        .trim();
      if (text) return res.status(200).json({ text, model });
    } catch (e) {
      console.error(`Gemini ${model} error: ${e.message}`);
    }
  }
  return res.status(504).json({ error: 'A IA demorou demasiado a responder. Tenta de novo — viagens longas podem precisar de uma segunda tentativa.' });
}
