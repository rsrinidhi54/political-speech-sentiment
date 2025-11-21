# PolitiSent - AI Political Sentiment Timeline

A modern web application to analyze the sentiment of political speeches over time using AI.

## Features
- **AI Analysis**: Uses a Transformer model (DistilBERT) running directly in your browser to analyze sentiment.
- **Timeline Visualization**: Visualizes sentiment trends across multiple speeches.
- **Privacy First**: All analysis happens locally in your browser. No data is sent to a server.

## How to Run
1. Double-click `start_server.bat`.
2. Open your web browser and navigate to `http://localhost:8000`.

## Usage
1. Enter a **Speech Title** (e.g., "Campaign Launch").
2. Select the **Date** of the speech.
3. Paste the **Speech Text**.
4. Click **Analyze Sentiment**.
5. Repeat for multiple speeches to see the trend line develop!

## Tech Stack
- HTML5, CSS3 (Glassmorphism Design)
- JavaScript (ES Modules)
- Chart.js (Visualization)
- Transformers.js (AI Model)
