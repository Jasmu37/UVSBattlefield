const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * Extracts a unique card ID from a URL
 * @param {string} url - The image URL
 * @returns {string} - A unique filename based on the card ID
 */
function extractCardId(url) {
    try {
        // Parse the URL to get the path
        const urlObj = new URL(url);
        const pathParts = urlObj.pathname.split('/');
        
        // Look for card patterns like /cards/setname/number.jpg
        if (pathParts.includes('cards') && pathParts.length >= 4) {
            const setIndex = pathParts.indexOf('cards') + 1;
            const set = pathParts[setIndex];
            const cardNumber = pathParts[setIndex + 1];
            
            if (set && cardNumber) {
                // Remove .jpg extension if present
                const cleanNumber = cardNumber.replace(/\.jpg$/, '');
                return `${set}_${cleanNumber}.jpg`;
            }
        }
        
        // Fallback: use the last part of the path
        const lastPart = pathParts[pathParts.length - 1];
        if (lastPart && lastPart.includes('.')) {
            return lastPart;
        }
        
        // If no good pattern found, create a hash-based filename
        const urlHash = Buffer.from(url).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 10);
        return `unknown_${urlHash}.jpg`;
        
    } catch (error) {
        console.error(`Error extracting card ID from ${url}:`, error.message);
        const urlHash = Buffer.from(url).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 10);
        return `error_${urlHash}.jpg`;
    }
}

/**
 * Downloads a single image
 * @param {string} url - The image URL to download
 * @param {string} filename - The filename to save as
 * @param {string} downloadPath - The directory to save in
 * @returns {Promise<boolean>} - Success status
 */
async function downloadImage(url, filename, downloadPath) {
    try {
        const filePath = path.join(downloadPath, filename);
        
        // Skip if file already exists
        if (fs.existsSync(filePath)) {
            console.log(`⏭️  Skipping ${filename} (already exists)`);
            return true;
        }

        console.log(`⬇️  Downloading ${filename}...`);
        
        const response = await axios.get(url, {
            responseType: 'stream',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            timeout: 30000
        });

        const writer = fs.createWriteStream(filePath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', () => {
                const stats = fs.statSync(filePath);
                console.log(`✅ Downloaded ${filename} (${(stats.size / 1024).toFixed(1)} KB)`);
                resolve(true);
            });
            writer.on('error', (err) => {
                console.error(`❌ Error writing ${filename}:`, err.message);
                reject(err);
            });
        });
        
    } catch (error) {
        console.error(`❌ Error downloading ${filename}:`, error.message);
        return false;
    }
}

/**
 * Main function to download all images
 */
async function main() {
    console.log('🖼️  Image Downloader Starting...');
    
    // Create the download directory
    const downloadPath = path.join(__dirname, 'scraped_images');
    if (!fs.existsSync(downloadPath)) {
        fs.mkdirSync(downloadPath, { recursive: true });
        console.log(`📁 Created download directory: ${downloadPath}`);
    } else {
        console.log(`📁 Using existing directory: ${downloadPath}`);
    }

    // Sample URLs from the scraping results (you can replace this with the full list)
    const imageUrls = [
        'https://universus.cards/cards/tmnt01/001.jpg',
        'https://universus.cards/cards/tmnt01/002.jpg',
        'https://universus.cards/cards/tmnt01/003.jpg',
        'https://universus.cards/cards/streetfighter/107.jpg',
        'https://universus.cards/cards/streetfighter/108.jpg',
        'https://universus.cards/cards/penny/001.jpg',
        'https://universus.cards/cards/penny/002.jpg',
        'https://universus.cards/cards/4pointpromo/001.jpg',
        'https://universus.cards/cards/4pointpromo/002.jpg',
        'https://universus.cards/cards/legacypromo/001.jpg',
        'https://universus.cards/cards/legacypromo/002.jpg',
        'https://universus.cards/cards/warhammer/007.jpg',
        'https://universus.cards/cards/warhammer/019.jpg'
    ];

    console.log(`📋 Starting download of ${imageUrls.length} images...`);
    
    let successCount = 0;
    let errorCount = 0;
    const processedFiles = [];

    for (let i = 0; i < imageUrls.length; i++) {
        const url = imageUrls[i];
        console.log(`\n📋 Processing ${i + 1}/${imageUrls.length}: ${url}`);
        
        try {
            // Extract unique card ID for filename
            const filename = extractCardId(url);
            console.log(`   Filename: ${filename}`);
            
            // Download the image
            const success = await downloadImage(url, filename, downloadPath);
            
            if (success) {
                successCount++;
                processedFiles.push({
                    url: url,
                    filename: filename,
                    status: 'success'
                });
            } else {
                errorCount++;
                processedFiles.push({
                    url: url,
                    filename: filename,
                    status: 'error'
                });
            }
            
            // Add a small delay to be respectful to the server
            if (i < imageUrls.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 200));
            }
            
        } catch (error) {
            console.error(`❌ Error processing ${url}:`, error.message);
            errorCount++;
            processedFiles.push({
                url: url,
                filename: 'error',
                status: 'error'
            });
        }
    }
    
    console.log('\n✅ Download complete!');
    console.log(`📊 Summary:`);
    console.log(`   Total processed: ${imageUrls.length}`);
    console.log(`   Successful downloads: ${successCount}`);
    console.log(`   Errors: ${errorCount}`);
    console.log(`   Files saved to: ${downloadPath}`);
    
    // Save a log file with all processed files
    const logPath = path.join(downloadPath, 'download_log.json');
    fs.writeFileSync(logPath, JSON.stringify(processedFiles, null, 2));
    console.log(`📝 Download log saved to: ${logPath}`);
}

// Run the script if called directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { downloadImage, extractCardId };
