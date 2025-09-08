const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Scrapes all image URLs from a given webpage
 * @param {string} url - The URL to scrape
 * @returns {Promise<Array<string>>} Array of image URLs found
 */
async function scrapeImages(url) {
    try {
        // Fetch the HTML content
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1'
            },
            timeout: 30000
        });

        // Load the HTML into cheerio
        const $ = cheerio.load(response.data);
        
        // Find all img tags
        const images = $('img');
        const imageUrls = [];

        // Extract src attributes from each img tag
        images.each((index, element) => {
            const src = $(element).attr('src');
            
            if (src) {
                // Convert relative URLs to absolute URLs
                const absoluteUrl = new URL(src, url).href;
                imageUrls.push(absoluteUrl);
            }
        });

        return imageUrls;

    } catch (error) {
        console.error(`❌ Error scraping ${url}:`, error.message);
        return [];
    }
}

/**
 * Main function to scrape all pages
 */
async function main() {
    console.log('Scraper starting...');
    console.log('Will scrape pages 1-288 for image URLs');
    
    const allImageUrls = [];
    const totalPages = 288;
    
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        console.log(`Scraping page ${pageNum} of ${totalPages}...`);
        
        const url = `https://universus.cards/?display=Images&p=${pageNum}`;
        const imageUrls = await scrapeImages(url);
        
        // Add all found images to our collection
        allImageUrls.push(...imageUrls);
        
        console.log(`Found ${imageUrls.length} images on page ${pageNum}`);
        
        // Print each image URL found on this page
        imageUrls.forEach(url => {
            console.log(url);
        });
        
        // Add a small delay to be respectful to the server
        if (pageNum < totalPages) {
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
    
    console.log('Scraping complete.');
    console.log(`\n📊 Summary: Total images found across all pages: ${allImageUrls.length}`);
    
    // Remove duplicates and show unique count
    const uniqueUrls = [...new Set(allImageUrls)];
    console.log(`📊 Unique images found: ${uniqueUrls.length}`);
}

// Run the script if called directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { scrapeImages };
