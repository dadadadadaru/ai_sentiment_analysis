const fs = require('fs');
const path = require('path');

// Load .env variables
try {
    const envFile = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
    envFile.split('\n').forEach(line => {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match) {
            const key = match[1];
            let value = match[2] || '';
            value = value.trim();
            process.env[key] = value;
        }
    });
} catch (e) {
    console.warn('.env file not found or could not be read.');
}

const express = require('express');
const analyzeHandler = require('./api/analyze.js');

const app = express();
app.use(express.json());

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Route for the serverless function
app.post('/api/analyze', (req, res) => {
    analyzeHandler(req, res).catch(err => {
        console.error('API Error:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    });
});

// For any other route, serve index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`===========================================`);
    console.log(`🚀 Development server is running!`);
    console.log(`👉 Please open: http://localhost:${PORT}`);
    console.log(`===========================================`);
});
