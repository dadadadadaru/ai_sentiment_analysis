const OpenAI = require('openai');
const { logAnalysis } = require('../lib/supabase');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { text } = req.body;

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: '분석할 텍스트가 제공되지 않았습니다.' });
  }

  if (text.length > 500) {
    return res.status(400).json({ error: '텍스트는 500자를 초과할 수 없습니다.' });
  }

  try {
    const prompt = `
당신은 감성 분석 전문가입니다. 주어진 텍스트의 감성을 분석하여 다음 JSON 형식으로만 응답하세요.
- sentiment: "positive", "negative", "neutral" 중 하나
- confidence: 0.0에서 1.0 사이의 숫자 (신뢰도)
- reason: 왜 그렇게 분석했는지에 대한 짧은 한국어 설명 (1-2문장)
- caution: 한국어의 이중 부정, 완곡 표현, 반어 표현을 주의해서 해석하세요.
'좋지 않은 것은 아니다', '나쁘지 않다', '추천 못 할 정도는 아니다' 같은 표현은
직접적인 부정보다 완곡한 긍정 또는 중립일 수 있습니다.
단어 하나가 아니라 문장 전체 의미와 최종 결론을 기준으로 판단하세요.

분석할 텍스트: "${text}"
`;

    const completion = await openai.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'gpt-3.5-turbo',
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const resultContent = completion.choices[0].message.content;
    const result = JSON.parse(resultContent);

    // Normalize response
    const normalizedResult = {
      sentiment: result.sentiment || 'neutral',
      confidence: parseFloat(result.confidence) || 0.5,
      reason: result.reason || '분석 결과를 도출했습니다.'
    };

    // Log to Supabase (optional)
    await logAnalysis(text, normalizedResult);

    return res.status(200).json(normalizedResult);
  } catch (error) {
    console.error('OpenAI API error:', error);
    return res.status(500).json({ error: '감성 분석 중 오류가 발생했습니다. 서버 설정을 확인하거나 잠시 후 다시 시도해주세요.' });
  }
};
