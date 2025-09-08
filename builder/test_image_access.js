const https = require('https');
const http = require('http');

// Test if we can access an image through the server
const testImageUrl = 'http://localhost:3000/final_images/tmnt01/tmnt01_1.jpg';

console.log('Testing image access through server...');
console.log('URL:', testImageUrl);

const request = http.get(testImageUrl, (response) => {
    console.log('Response status:', response.statusCode);
    console.log('Response headers:', response.headers);
    
    if (response.statusCode === 200) {
        console.log('✅ SUCCESS: Image is accessible through the server!');
        console.log('Content-Type:', response.headers['content-type']);
        console.log('Content-Length:', response.headers['content-length']);
    } else {
        console.log('❌ FAILED: Image not accessible');
    }
    
    response.on('data', (chunk) => {
        // Don't log the actual image data, just confirm we're receiving it
    });
    
    response.on('end', () => {
        console.log('✅ Response completed');
        process.exit(0);
    });
});

request.on('error', (error) => {
    console.error('❌ Request failed:', error.message);
    process.exit(1);
});

// Timeout after 5 seconds
request.setTimeout(5000, () => {
    console.error('❌ Request timed out');
    request.destroy();
    process.exit(1);
});

