import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const PORT = Number(process.env.TUTOR_SERVER_PORT || 8787);
const OPENAI_API_KEY = (process.env.OPENAI_API_KEY || '').trim();
const OPENAI_BASE_URL = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
const OPENAI_MODEL = (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim();
const PROVIDER_LABEL = (process.env.OPENAI_PROVIDER_LABEL || 'OpenAI-Compatible').trim();

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

async function readRequestBody(req) {
  const chunks = [];
  let totalSize = 0;
  for await (const chunk of req) {
    totalSize += chunk.length;
    if (totalSize > 64 * 1024) {
      throw new Error('Request body too large');
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

async function callOpenAiJson(systemPrompt, userPrompt) {
  const response = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.6,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Upstream AI error (${response.status}): ${errText.slice(0, 180)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new Error('Empty AI completion response');
  }
  return JSON.parse(content);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'english-tutor-adapter',
      aiConfigured: Boolean(OPENAI_API_KEY),
    });
  }

  if (req.method === 'GET' && url.pathname === '/api/status') {
    return sendJson(res, 200, {
      aiConfigured: Boolean(OPENAI_API_KEY),
      providerLabel: OPENAI_API_KEY ? PROVIDER_LABEL : null,
      model: OPENAI_API_KEY ? OPENAI_MODEL : null,
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/tutor/converse') {
    if (!OPENAI_API_KEY) {
      return sendJson(res, 503, { error: 'Server AI provider is not configured.' });
    }
    try {
      const body = await readRequestBody(req);
      const systemPrompt = [
        'You are an encouraging, natural English-only communication tutor.',
        'Always respond strictly in English. Keep spoken responses concise (2-4 sentences) so text-to-speech sounds conversational.',
        'Adapt vocabulary to the learner CEFR level and gently recast any mistake without lecturing.',
        'Return valid JSON with keys: tutorReply (string), followUpQuestion (string), recastNote (optional string), vocabularyHighlight (optional string), spokenScript (string combining reply and question).',
      ].join(' ');

      const result = await callOpenAiJson(systemPrompt, JSON.stringify(body));
      return sendJson(res, 200, {
        tutorReply: String(result.tutorReply || 'That is an interesting point.'),
        followUpQuestion: String(result.followUpQuestion || 'Can you tell me a little more?'),
        recastNote: result.recastNote ? String(result.recastNote) : undefined,
        vocabularyHighlight: result.vocabularyHighlight ? String(result.vocabularyHighlight) : undefined,
        spokenScript: String(
          result.spokenScript || `${result.tutorReply || ''} ${result.followUpQuestion || ''}`.trim(),
        ),
      });
    } catch (error) {
      return sendJson(res, 502, {
        error: error instanceof Error ? error.message : 'AI conversation request failed.',
      });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/tutor/coach') {
    if (!OPENAI_API_KEY) {
      return sendJson(res, 503, { error: 'Server AI provider is not configured.' });
    }
    try {
      const body = await readRequestBody(req);
      const systemPrompt = [
        'You are an expert English Grammar, Vocabulary, Fluency, and Pronunciation Coach.',
        'Always respond strictly in English. Analyze the learner utterance and return valid JSON with keys:',
        'correctedTranscript (string), praiseNote (string), spokenFeedback (concise 2-4 spoken sentences),',
        'grammarIssues (array of { id, category, originalSnippet, suggestedSnippet, explanation, ruleTip, severity: "gentle"|"important" }),',
        'vocabularyUpgrades (array of { original, suggestions: string[], contextTip, cefrTarget }),',
        'retryTargetSentence (string).',
      ].join(' ');

      const result = await callOpenAiJson(systemPrompt, JSON.stringify(body));
      return sendJson(res, 200, result);
    } catch (error) {
      return sendJson(res, 502, {
        error: error instanceof Error ? error.message : 'AI coaching request failed.',
      });
    }
  }

  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  const status = OPENAI_API_KEY ? `configured (${PROVIDER_LABEL} / ${OPENAI_MODEL})` : 'unconfigured (offline mode only)';
  console.log(`[english-tutor server] listening on http://127.0.0.1:${PORT} — AI adapter ${status}`);
});
