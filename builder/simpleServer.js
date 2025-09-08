const express = require('express');
const path = require('path');

const app = express();
const PORT = 8080;

// Serve static files from the parent directory
app.use(express.static(path.join(__dirname, '..')));

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🌐 Web server running on http://localhost:${PORT}`);
    console.log(`📄 Serving files from: ${path.join(__dirname, '..')}`);
});
