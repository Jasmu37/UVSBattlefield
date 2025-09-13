const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/cards', (req, res) => {
    try {
        const cards = require('./src/complete_card_database.json');
        res.json(cards);
    } catch (error) {
        res.status(500).json({ error: 'Database not found' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 UVS Server running on http://localhost:${PORT}`);
    console.log('📋 Ready for validation!');
});
