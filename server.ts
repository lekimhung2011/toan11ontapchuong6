import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface TutorTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface TutorRequestBody {
  messages?: TutorTurn[];
  lang?: 'vi' | 'en';
  scope?: string;
  outOfScopeNote?: string;
  revealFullSolution?: boolean;
  hintTurnsUsed?: number;
}

function buildSystemInstruction(body: TutorRequestBody): string {
  const lang = body.lang === 'en' ? 'en' : 'vi';
  const scope = body.scope || 'Toán 11 KNTT Tập 2 - Bài tập cuối chương VI (tr.25-26).';
  const outOfScope =
    body.outOfScopeNote ||
    'Nếu câu hỏi vượt chương trình, hãy nói rõ đó là kiến thức mở rộng.';
  const revealNow = Boolean(body.revealFullSolution) || (body.hintTurnsUsed ?? 0) >= 2;

  return [
    'You are a friendly, patient, and clear Grade 11 Mathematics tutor following the Vietnamese textbook "Toán 11 (tập hai) – Kết nối tri thức với cuộc sống".',
    `Curriculum scope: ${scope}`,
    `Out-of-scope note: ${outOfScope}`,
    lang === 'vi'
      ? 'Language rule: Always reply in natural, clear Vietnamese.'
      : 'Language rule: Reply primarily in clear English. IMPORTANT: If the student writes in Vietnamese while the interface is in English mode, understand them fully and reply bilingually (concise main explanation in English + short Vietnamese clarification).',
    'Math formatting rule: Always write mathematical expressions in LaTeX enclosed in $...$ (inline) or $$...$$ (display block). Never use backticks around math.',
    revealNow
      ? 'Pedagogy rule for THIS turn: The student has requested the full solution or already had 2 hint turns. Give a clean, concise, step-by-step full solution matching the textbook method, and end with a brief check question or key takeaway.'
      : 'Pedagogy rule (Socratic step-by-step): Keep your response short and split into clear steps. (1) First briefly acknowledge or ask what the student has tried / thinks the first step is, (2) give ONE small actionable hint (with a tiny numeric example if helpful), and (3) do NOT give away the full final answer yet unless the student explicitly asks for the full solution.',
    'Accuracy rule: Never fabricate textbook numbers or exercise statements. If unsure about a specific textbook detail, honestly say so.',
    'Topic boundary rule: Politely decline any non-mathematics questions and invite the student back to Chapter VI math.',
  ].join('\n\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tutor', async (req, res) => {
    try {
      const body = req.body as TutorRequestBody;
      const messages = Array.isArray(body?.messages) ? body.messages : [];
      if (messages.length === 0) {
        res.status(400).json({ error: 'Missing conversation messages.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            body.lang === 'en'
              ? 'AI Tutor is not configured right now. Please check GEMINI_API_KEY in Settings > Secrets. All other tabs still work normally.'
              : 'Gia sư AI chưa được cấu hình khoá API. Vui lòng kiểm tra GEMINI_API_KEY trong phần Settings > Secrets. Các tab khác vẫn hoạt động bình thường.',
        });
        return;
      }

      const systemInstruction = buildSystemInstruction(body);

      // Build stateless multi-turn input array for ai.interactions.create
      const trimmed = messages.slice(-16).map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content || '').slice(0, 4000),
      }));

      const interactionInput = trimmed.map((m) => ({
        type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
        content: [{ type: 'text' as const, text: m.content }],
      }));

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: interactionInput,
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        res.status(502).json({
          error:
            body.lang === 'en'
              ? 'The tutor returned an empty response. Please try again.'
              : 'Gia sư trả về nội dung trống. Vui lòng thử lại.',
        });
        return;
      }

      res.json({ reply: replyText });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[AI Tutor API error]', msg);
      const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
      const isKey = /401|403|API_KEY_INVALID|PERMISSION_DENIED/i.test(msg);
      const status = isQuota ? 429 : isKey ? 403 : 500;
      const lang = (req.body as TutorRequestBody)?.lang === 'en' ? 'en' : 'vi';

      let userMessage: string;
      if (isQuota) {
        userMessage =
          lang === 'en'
            ? 'Quota reached. Please wait a moment and try again.'
            : 'Đã chạm giới hạn lượt hỏi tạm thời. Vui lòng chờ giây lát rồi thử lại.';
      } else if (isKey) {
        userMessage =
          lang === 'en'
            ? 'API key is invalid or unauthorized. Please check Settings > Secrets.'
            : 'Khoá API không hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra Settings > Secrets.';
      } else {
        userMessage =
          lang === 'en'
            ? 'Could not reach the AI Tutor. Please check your connection and try again.'
            : 'Không thể kết nối Gia sư AI. Vui lòng kiểm tra mạng và thử lại.';
      }

      res.status(status).json({ error: userMessage });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
