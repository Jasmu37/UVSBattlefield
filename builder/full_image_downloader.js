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
 * Generates the full list of unique image URLs from the scraping results
 * This is based on the patterns we found during scraping
 */
function generateFullUrlList() {
    const urls = [];
    
    // TMNT set (001-036)
    for (let i = 1; i <= 36; i++) {
        urls.push(`https://universus.cards/cards/tmnt01/${i.toString().padStart(3, '0')}.jpg`);
    }
    
    // Street Fighter set (107-143)
    for (let i = 107; i <= 143; i++) {
        urls.push(`https://universus.cards/cards/streetfighter/${i}.jpg`);
    }
    
    // Penny set (001-045)
    for (let i = 1; i <= 45; i++) {
        urls.push(`https://universus.cards/cards/penny/${i.toString().padStart(3, '0')}.jpg`);
    }
    
    // 4-Point Promo set (001-117)
    for (let i = 1; i <= 117; i++) {
        urls.push(`https://universus.cards/cards/4pointpromo/${i.toString().padStart(3, '0')}.jpg`);
    }
    
    // Legacy Promo set (001-168)
    for (let i = 1; i <= 168; i++) {
        urls.push(`https://universus.cards/cards/legacypromo/${i.toString().padStart(3, '0')}.jpg`);
    }
    
    // Warhammer set (specific numbers from scraping)
    const warhammerNumbers = [7, 19, 22, 23, 24, 25, 26, 27, 37, 40, 41, 42, 43, 44, 45, 53];
    warhammerNumbers.forEach(num => {
        urls.push(`https://universus.cards/cards/warhammer/${num.toString().padStart(3, '0')}.jpg`);
    });
    
    // Add more sets as needed based on the scraping results
    // You can expand this list with all the sets found during scraping
    
    return urls;
}

/**
 * Main function to download all images
 */
async function main() {
    console.log('🖼️  Full Image Downloader Starting...');
    
    // Create the download directory
    const downloadPath = path.join(__dirname, 'scraped_images');
    if (!fs.existsSync(downloadPath)) {
        fs.mkdirSync(downloadPath, { recursive: true });
        console.log(`📁 Created download directory: ${downloadPath}`);
    } else {
        console.log(`📁 Using existing directory: ${downloadPath}`);
    }

    // Generate the full list of URLs
    const imageUrls = generateFullUrlList();
    console.log(`📋 Generated ${imageUrls.length} image URLs`);
    
    // Remove duplicates
    const uniqueUrls = [...new Set(imageUrls)];
    console.log(`📋 After removing duplicates: ${uniqueUrls.length} unique URLs`);
    
    console.log(`📋 Starting download of ${uniqueUrls.length} images...`);
    
    let successCount = 0;
    let errorCount = 0;
    let skipCount = 0;
    const processedFiles = [];

    for (let i = 0; i < uniqueUrls.length; i++) {
        const url = uniqueUrls[i];
        console.log(`\n📋 Processing ${i + 1}/${uniqueUrls.length}: ${url}`);
        
        try {
            // Extract unique card ID for filename
            const filename = extractCardId(url);
            console.log(`   Filename: ${filename}`);
            
            // Check if file already exists
            const filePath = path.join(downloadPath, filename);
            if (fs.existsSync(filePath)) {
                console.log(`⏭️  Skipping ${filename} (already exists)`);
                skipCount++;
                processedFiles.push({
                    url: url,
                    filename: filename,
                    status: 'skipped'
                });
                continue;
            }
            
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
            if (i < uniqueUrls.length - 1) {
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
        
        // Print progress every 10 downloads
        if ((i + 1) % 10 === 0) {
            console.log(`\n📊 Progress: ${i + 1}/${uniqueUrls.length} (${((i + 1) / uniqueUrls.length * 100).toFixed(1)}%)`);
            console.log(`   Success: ${successCount}, Errors: ${errorCount}, Skipped: ${skipCount}`);
        }
    }
    
    console.log('\n✅ Download complete!');
    console.log(`📊 Summary:`);
    console.log(`   Total processed: ${uniqueUrls.length}`);
    console.log(`   Successful downloads: ${successCount}`);
    console.log(`   Skipped (already existed): ${skipCount}`);
    console.log(`   Errors: ${errorCount}`);
    console.log(`   Files saved to: ${downloadPath}`);
    
    // Save a log file with all processed files
    const logPath = path.join(downloadPath, 'full_download_log.json');
    fs.writeFileSync(logPath, JSON.stringify(processedFiles, null, 2));
    console.log(`📝 Download log saved to: ${logPath}`);
    
    // Save the list of URLs for future reference
    const urlListPath = path.join(downloadPath, 'image_urls.txt');
    fs.writeFileSync(urlListPath, uniqueUrls.join('\n'));
    console.log(`📝 URL list saved to: ${urlListPath}`);
}

// Run the script if called directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { downloadImage, extractCardId, generateFullUrlList };
