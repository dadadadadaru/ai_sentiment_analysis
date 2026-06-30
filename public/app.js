document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('analyze-form');
    const textInput = document.getElementById('text-input');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.spinner');
    const errorMessage = document.getElementById('error-message');
    
    const resultSection = document.getElementById('result-section');
    const sentimentBadge = document.getElementById('sentiment-badge');
    const confidenceFill = document.getElementById('confidence-fill');
    const confidenceText = document.getElementById('confidence-text');
    const reasonText = document.getElementById('reason-text');

    // Sentiment text mappings
    const sentimentText = {
        'positive': '긍정',
        'negative': '부정',
        'neutral': '중립'
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const text = textInput.value.trim();
        
        // Validation
        if (!text) {
            showError('분석할 문장을 입력해주세요.');
            return;
        }
        if (text.length > 500) {
            showError('문장은 500자 이내로 입력해주세요.');
            return;
        }

        // Clear previous state
        clearError();
        setLoading(true);
        resultSection.classList.add('hidden');

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || '서버 응답 오류가 발생했습니다.');
            }

            displayResult(data);

        } catch (error) {
            showError(error.message || '분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        if (isLoading) {
            submitBtn.disabled = true;
            btnText.classList.add('hidden');
            spinner.classList.remove('hidden');
        } else {
            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            spinner.classList.add('hidden');
        }
    }

    function showError(msg) {
        errorMessage.textContent = msg;
    }

    function clearError() {
        errorMessage.textContent = '';
    }

    function displayResult(data) {
        const { sentiment, confidence, reason } = data;

        // Reset classes
        sentimentBadge.className = 'badge';
        confidenceFill.className = 'progress-fill';

        // Apply new classes and text
        sentimentBadge.classList.add(sentiment); // 'positive', 'negative', 'neutral'
        sentimentBadge.textContent = sentimentText[sentiment] || sentiment;
        
        confidenceFill.classList.add(sentiment);
        
        // Animate progress bar
        setTimeout(() => {
            const percentage = Math.round(confidence * 100);
            confidenceFill.style.width = `${percentage}%`;
            confidenceText.textContent = `${percentage}%`;
        }, 50);

        reasonText.textContent = reason;

        // Show result section
        resultSection.classList.remove('hidden');
        
        // Scroll to result smoothly
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
});
