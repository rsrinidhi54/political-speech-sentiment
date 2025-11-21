import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.14.0';

// Skip local model checks since we are running in browser
env.allowLocalModels = false;
env.useBrowserCache = true;

let classifier = null;

// Singleton to load the model
async function getClassifier() {
    if (!classifier) {
        console.log('Loading model...');
        classifier = await pipeline('sentiment-analysis', 'Xenova/distilbert-base-uncased-finetuned-sst-2-english');
        console.log('Model loaded.');
    }
    return classifier;
}

self.addEventListener('message', async (event) => {
    const { text, id } = event.data;

    try {
        const pipe = await getClassifier();
        
        // Split text into sentences (simple regex)
        // Limit to first 50 sentences for performance in this demo if text is huge
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        const chunks = sentences.slice(0, 100); // Cap at 100 sentences for speed

        const results = await pipe(chunks);

        // Calculate aggregate score
        // LABEL_1 = Positive, LABEL_0 = Negative
        let totalScore = 0;
        let positiveCount = 0;
        let negativeCount = 0;

        const detailedResults = results.map((res, index) => {
            const isPositive = res.label === 'POSITIVE';
            const score = isPositive ? res.score : -res.score;
            
            if (isPositive) positiveCount++;
            else negativeCount++;
            
            totalScore += score;

            return {
                sentence: chunks[index],
                score: score,
                label: res.label
            };
        });

        const averageScore = totalScore / chunks.length;

        self.postMessage({
            status: 'complete',
            id: id,
            result: {
                averageScore: averageScore, // -1 to 1
                positiveCount,
                negativeCount,
                detailedResults
            }
        });

    } catch (error) {
        self.postMessage({
            status: 'error',
            id: id,
            error: error.message
        });
    }
});
