const express = require('express');
const path = require('path');
const fs = require('fs');

// Create a test server
const app = express();
const PORT = 3001;

// Check if combined_images folder exists
const imagesPath = path.join(__dirname, 'combined_images');
console.log('🔍 Checking static file serving...');
console.log(`📁 Images path: ${imagesPath}`);
console.log(`📁 Path exists: ${fs.existsSync(imagesPath)}`);

if (fs.existsSync(imagesPath)) {
    const files = fs.readdirSync(imagesPath).filter(file => file.endsWith('.jpg'));
    console.log(`📁 Found ${files.length} image files`);
    
    if (files.length > 0) {
        console.log(`📁 Sample files:`);
        files.slice(0, 3).forEach(file => {
            console.log(`   - ${file}`);
        });
    }
}

// Serve static files from the combined_images folder
app.use('/combined_images', express.static(imagesPath));

// Test endpoint to list available files
app.get('/test-files', (req, res) => {
    if (fs.existsSync(imagesPath)) {
        const files = fs.readdirSync(imagesPath).filter(file => file.endsWith('.jpg'));
        res.json({
            message: 'Files available',
            count: files.length,
            sampleFiles: files.slice(0, 10),
            path: imagesPath
        });
    } else {
        res.json({
            error: 'Images folder not found',
            path: imagesPath
        });
    }
});

// Test endpoint to check if a specific file exists
app.get('/test-file/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(imagesPath, filename);
    
    if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        res.json({
            exists: true,
            filename: filename,
            size: stats.size,
            path: filePath
        });
    } else {
        res.json({
            exists: false,
            filename: filename,
            path: filePath
        });
    }
});

// Start the test server
app.listen(PORT, () => {
    console.log(`🧪 Test server running on http://localhost:${PORT}`);
    console.log(`📁 Static files served from: ${imagesPath}`);
    console.log(`🔗 Test endpoints:`);
    console.log(`   - http://localhost:${PORT}/test-files`);
    console.log(`   - http://localhost:${PORT}/test-file/[filename]`);
    console.log(`   - http://localhost:${PORT}/combined_images/[filename]`);
});
