// State
let speeches = [];
let chart = null;
const worker = new Worker('worker.js', { type: 'module' });

// DOM Elements
const titleInput = document.getElementById('speech-title');
const dateInput = document.getElementById('speech-date');
const textInput = document.getElementById('speech-text');
const analyzeBtn = document.getElementById('analyze-btn');
const statusMsg = document.getElementById('status-message');
const speechList = document.getElementById('speech-list');
const ctx = document.getElementById('sentiment-chart').getContext('2d');

// Initialize Chart
function initChart() {
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            datasets: [{
                label: 'Sentiment Trend',
                data: [],
                borderColor: '#38bdf8',
                backgroundColor: 'rgba(56, 189, 248, 0.1)',
                borderWidth: 3,
                pointBackgroundColor: '#818cf8',
                pointRadius: 6,
                pointHoverRadius: 8,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    type: 'time',
                    time: {
                        unit: 'month',
                        displayFormats: {
                            month: 'MMM yyyy'
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                },
                y: {
                    min: -1,
                    max: 1,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#94a3b8',
                        callback: function (value) {
                            if (value === 1) return 'Positive';
                            if (value === -1) return 'Negative';
                            if (value === 0) return 'Neutral';
                            return '';
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    padding: 10,
                    callbacks: {
                        label: function (context) {
                            const score = context.raw.y.toFixed(2);
                            return `Sentiment: ${score}`;
                        }
                    }
                }
            }
        }
    });
}

// Worker Message Handler
worker.onmessage = (e) => {
    const { status, result, error } = e.data;

    setLoading(false);

    if (status === 'complete') {
        addSpeechToState(result);
        statusMsg.textContent = 'Analysis complete!';
        statusMsg.style.color = 'var(--success)';

        // Clear inputs
        titleInput.value = '';
        textInput.value = '';
        // Keep date or clear? Clear.
        dateInput.value = '';
    } else {
        statusMsg.textContent = 'Error: ' + error;
        statusMsg.style.color = 'var(--danger)';
    }
};

function setLoading(isLoading) {
    if (isLoading) {
        analyzeBtn.classList.add('loading');
        analyzeBtn.disabled = true;
        statusMsg.textContent = 'Analyzing... (This may take a moment for the first run)';
        statusMsg.style.color = 'var(--text-secondary)';
    } else {
        analyzeBtn.classList.remove('loading');
        analyzeBtn.disabled = false;
    }
}

function addSpeechToState(analysisResult) {
    const title = titleInput.value || 'Untitled Speech';
    const date = dateInput.value || new Date().toISOString().split('T')[0];

    const newSpeech = {
        id: Date.now(),
        title,
        date,
        score: analysisResult.averageScore,
        details: analysisResult
    };

    speeches.push(newSpeech);

    // Sort by date
    speeches.sort((a, b) => new Date(a.date) - new Date(b.date));

    updateUI();
}

function updateUI() {
    // Update List
    speechList.innerHTML = '';
    if (speeches.length === 0) {
        speechList.innerHTML = '<li class="empty-state">No speeches analyzed yet.</li>';
    } else {
        speeches.forEach(speech => {
            const li = document.createElement('li');
            li.className = 'speech-item';

            const scoreClass = speech.score > 0.2 ? 'score-positive' : (speech.score < -0.2 ? 'score-negative' : 'score-neutral');
            const sentimentLabel = speech.score > 0.2 ? 'Positive' : (speech.score < -0.2 ? 'Negative' : 'Neutral');

            li.innerHTML = `
                <div class="speech-header">
                    <span class="speech-title">${speech.title}</span>
                    <span class="speech-date">${new Date(speech.date).toLocaleDateString()}</span>
                </div>
                <div class="speech-sentiment">
                    <span>Score:</span>
                    <span class="sentiment-score ${scoreClass}">${speech.score.toFixed(2)} (${sentimentLabel})</span>
                </div>
            `;
            speechList.appendChild(li);
        });
    }

    // Update Chart
    const chartData = speeches.map(s => ({
        x: s.date,
        y: s.score,
        title: s.title // Custom prop for tooltip? Need to access via context.raw
    }));

    chart.data.datasets[0].data = chartData;
    chart.update();
}

// Event Listeners
analyzeBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (!text) {
        statusMsg.textContent = 'Please enter some text.';
        statusMsg.style.color = 'var(--danger)';
        return;
    }

    setLoading(true);
    worker.postMessage({
        text,
        id: Date.now()
    });
});

// Initialize
initChart();

// Set default date to today
dateInput.valueAsDate = new Date();
