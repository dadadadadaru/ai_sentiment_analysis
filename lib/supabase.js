const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Create a single supabase client for interacting with your database
// Only initialize if environment variables are provided
const supabase = (supabaseUrl && supabaseKey) 
    ? createClient(supabaseUrl, supabaseKey) 
    : null;

/**
 * 로그 기록용 유틸리티 함수
 * @param {string} text 원본 텍스트
 * @param {object} result 분석 결과 (sentiment, confidence, reason)
 */
async function logAnalysis(text, result) {
    if (!supabase) {
        // Supabase 설정이 없으면 조용히 넘어감 (선택적 기능)
        return;
    }

    try {
        const { error } = await supabase
            .from('sentiment_logs')
            .insert([
                { 
                    input_text: text, 
                    sentiment: result.sentiment,
                    confidence: result.confidence,
                    reason: result.reason,
                    created_at: new Date().toISOString()
                }
            ]);

        if (error) {
            console.error('Supabase logging error:', error);
        }
    } catch (err) {
        console.error('Failed to log to Supabase:', err);
    }
}

module.exports = { supabase, logAnalysis };
