const { OpenAI } = require('openai');

function normalizeSentiment(value) {
  const v = String(value || '').toLowerCase();
  if (v.includes('pos') || v.includes('긍정')) return '긍정';
  if (v.includes('neg') || v.includes('부정')) return '부정';
  return '중립';
}

async function analyzeWithOpenAI(text) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY가 설정되지 않았습니다.');
  }
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const prompt = `다음 문장의 감성을 분석해 JSON만 반환하세요. 형식: {"sentiment":"긍정|부정|중립","confidence":0-100,"reason":"짧은 한국어 이유"}
문장: ${text}`;
  const response = await client.chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2
  });
  const content = response.choices?.[0]?.message?.content || '{}';
  let parsed = {};
  try { parsed = JSON.parse(content); } catch {}
  const sentiment = normalizeSentiment(parsed.sentiment);
  const confidence = Math.max(0, Math.min(100, Number(parsed.confidence) || 0));
  const reason = String(parsed.reason || '분석 결과를 해석하기 어려웠습니다.').trim();
  return { sentiment, confidence, reason };
}

module.exports = { analyzeWithOpenAI };
